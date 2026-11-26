import { useState, useRef, useEffect, useCallback } from 'react';
import {
  buildSlideNarrationPrompt,
  decodePcm16Base64ToFloat32,
  encodeFloat32ToPcm16Base64,
  computeNextChunkStartTime,
} from '../utils/presentationLogic';
import type { KeynoteSlide } from '../data/keynoteSlides';

export type LiveVoiceName = 'Zephyr' | 'Kore' | 'Puck' | 'Fenrir' | 'Charon';

export type LiveNarrationStatus =
  | 'idle'
  | 'connecting'
  | 'speaking'
  | 'completed'
  | 'autoplay_blocked'
  | 'mic_listening'
  | 'error';

interface UseGeminiLiveNarratorOptions {
  onTurnComplete?: () => void;
}

export function useGeminiLiveNarrator(options?: UseGeminiLiveNarratorOptions) {
  const [status, setStatus] = useState<LiveNarrationStatus>('idle');
  const [voiceName, setVoiceName] = useState<LiveVoiceName>('Zephyr');
  const [isMuted, setIsMuted] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [micActive, setMicActive] = useState(false);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const currentTurnIdRef = useRef(0);
  const voiceNameRef = useRef<LiveVoiceName>('Zephyr');
  const isMutedRef = useRef(false);
  const onTurnCompleteRef = useRef(options?.onTurnComplete);
  const rafLevelRef = useRef(0);
  const pendingSlideRef = useRef<{ slide: KeynoteSlide; index: number; total: number } | null>(null);

  // Mic capture refs (16kHz PCM input)
  const micStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const micActiveRef = useRef(false);

  useEffect(() => {
    onTurnCompleteRef.current = options?.onTurnComplete;
  }, [options?.onTurnComplete]);

  useEffect(() => {
    voiceNameRef.current = voiceName;
  }, [voiceName]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : 1;
    }
  }, [isMuted]);

  // Check if server has GEMINI_API_KEY configured
  useEffect(() => {
    let active = true;
    fetch('/api/live/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === 'boolean') {
          setServerConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setServerConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Live audio level meter loop
  useEffect(() => {
    const dataArray = new Uint8Array(32);
    const tick = () => {
      const analyser = analyserRef.current;
      if (analyser && activeSourcesRef.current.size > 0 && !isMutedRef.current) {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const normalized = Math.min(1, sum / (dataArray.length * 115));
        setAudioLevel(normalized);
      } else {
        setAudioLevel((prev) => (prev > 0.01 ? prev * 0.78 : 0));
      }
      rafLevelRef.current = window.requestAnimationFrame(tick);
    };
    rafLevelRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafLevelRef.current);
  }, []);

  const stopPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    activeSourcesRef.current.clear();
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const stopMicCapture = useCallback(() => {
    micActiveRef.current = false;
    setMicActive(false);
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (micStreamRef.current) {
      for (const track of micStreamRef.current.getTracks()) {
        track.stop();
      }
      micStreamRef.current = null;
    }
  }, []);

  const socketPromiseRef = useRef<Promise<WebSocket> | null>(null);

  const createOutputContextIfNeeded = useCallback(() => {
    if (!outputAudioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx({ sampleRate: 24000 });
      const gain = ctx.createGain();
      gain.gain.value = isMutedRef.current ? 0 : 1;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      outputAudioCtxRef.current = ctx;
      gainNodeRef.current = gain;
      analyserRef.current = analyser;
    }
    return outputAudioCtxRef.current;
  }, []);

  // Call synchronously inside onClick/keydown handlers so browsers unlock Web Audio reliably
  const unlockAudioSync = useCallback(() => {
    try {
      const ctx = createOutputContextIfNeeded();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // ignore AudioContext restriction errors
    }
  }, [createOutputContextIfNeeded]);

  const ensureOutputAudioContext = useCallback(async (): Promise<'running' | 'suspended'> => {
    const ctx = createOutputContextIfNeeded();
    if (ctx.state === 'suspended') {
      try {
        // Race resume() with a short timeout because Chromium leaves resume() pending indefinitely without a user gesture
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise<void>((resolve) => window.setTimeout(resolve, 180)),
        ]);
      } catch {
        // Browser requires user gesture
      }
    }
    return ctx.state === 'running' ? 'running' : 'suspended';
  }, [createOutputContextIfNeeded]);

  const schedulePcmChunk = useCallback((base64Pcm: string) => {
    const ctx = outputAudioCtxRef.current;
    const gain = gainNodeRef.current;
    if (!ctx || !gain) return;

    const samples = decodePcm16Base64ToFloat32(base64Pcm);
    if (samples.length === 0) return;

    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);

    const { startAt, nextAfter } = computeNextChunkStartTime(
      ctx.currentTime,
      nextStartTimeRef.current,
      buffer.duration
    );
    nextStartTimeRef.current = nextAfter;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
    source.start(startAt);
  }, []);

  const ensureSocket = useCallback((): Promise<WebSocket> => {
    const existing = wsRef.current;
    if (existing && existing.readyState === WebSocket.OPEN) {
      return Promise.resolve(existing);
    }
    if (existing && existing.readyState === WebSocket.CONNECTING && socketPromiseRef.current) {
      return socketPromiseRef.current;
    }

    const promise = new Promise<WebSocket>((resolve, reject) => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live-narrator`);
      wsRef.current = ws;

      const timeout = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          ws.close();
          socketPromiseRef.current = null;
          reject(new Error('Tempo esgotado ao conectar ao narrador Google Live.'));
        }
      }, 10_000);

      ws.onopen = () => {
        window.clearTimeout(timeout);
        socketPromiseRef.current = null;
        resolve(ws);
      };

      ws.onerror = () => {
        window.clearTimeout(timeout);
        socketPromiseRef.current = null;
        reject(new Error('Não foi possível conectar ao serviço Google Live.'));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
            turnId?: number;
          };

          if (msg.type === 'live:connecting') {
            if (typeof msg.turnId === 'number') currentTurnIdRef.current = msg.turnId;
            setStatus('connecting');
            setErrorMessage('');
            return;
          }

          if (msg.type === 'live:speaking') {
            if (typeof msg.turnId === 'number') currentTurnIdRef.current = msg.turnId;
            setStatus('speaking');
            return;
          }

          if (msg.type === 'live:mic_ready') {
            if (typeof msg.turnId === 'number') currentTurnIdRef.current = msg.turnId;
            setStatus('mic_listening');
            return;
          }

          if (msg.type === 'live:audio' && msg.data) {
            if (typeof msg.turnId === 'number' && msg.turnId !== currentTurnIdRef.current) return;
            setStatus((prev) => (prev === 'mic_listening' ? prev : 'speaking'));
            schedulePcmChunk(msg.data);
            return;
          }

          if (msg.type === 'live:transcript' && msg.text) {
            if (typeof msg.turnId === 'number' && msg.turnId !== currentTurnIdRef.current) return;
            setLiveTranscript((prev) => (prev ? `${prev}${msg.text}` : msg.text!));
            return;
          }

          if (msg.type === 'live:interrupted') {
            stopPlayback();
            return;
          }

          if (msg.type === 'live:turn_complete') {
            if (typeof msg.turnId === 'number' && msg.turnId !== currentTurnIdRef.current) return;
            // Wait until queued audio finishes playing before firing completion
            const ctx = outputAudioCtxRef.current;
            const remainingMs = ctx
              ? Math.max(200, Math.round((nextStartTimeRef.current - ctx.currentTime) * 1000) + 250)
              : 300;
            const completedTurn = currentTurnIdRef.current;
            window.setTimeout(() => {
              if (currentTurnIdRef.current === completedTurn) {
                setStatus((prev) => (prev === 'mic_listening' ? prev : 'completed'));
                onTurnCompleteRef.current?.();
              }
            }, remainingMs);
            return;
          }

          if (msg.type === 'live:stopped') {
            stopPlayback();
            setStatus('idle');
            return;
          }

          if (msg.type === 'live:error') {
            stopPlayback();
            setStatus('error');
            setErrorMessage(msg.message || 'Erro ao reproduzir narração do Google Live.');
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        socketPromiseRef.current = null;
      };
    });

    socketPromiseRef.current = promise;
    return promise;
  }, [schedulePcmChunk, stopPlayback]);

  const narrateSlide = useCallback(
    async (
      slide: KeynoteSlide,
      slideIndex: number,
      totalSlides: number,
      opts?: { fromAutoStart?: boolean }
    ) => {
      stopMicCapture();
      stopPlayback();
      setErrorMessage('');
      setLiveTranscript('');
      pendingSlideRef.current = { slide, index: slideIndex, total: totalSlides };

      const audioState = await ensureOutputAudioContext();
      if (audioState !== 'running') {
        setStatus('autoplay_blocked');
        return false;
      }

      try {
        setStatus('connecting');
        const ws = await ensureSocket();
        const prompt = buildSlideNarrationPrompt(slide, slideIndex + 1, totalSlides);
        ws.send(
          JSON.stringify({
            type: 'live:narrate',
            prompt,
            voiceName: voiceNameRef.current,
          })
        );
        return true;
      } catch (err) {
        if (opts?.fromAutoStart) {
          setStatus('autoplay_blocked');
        } else {
          setStatus('error');
          setErrorMessage(
            err instanceof Error ? err.message : 'Não foi possível iniciar a narração Google Live.'
          );
        }
        return false;
      }
    },
    [ensureOutputAudioContext, ensureSocket, stopMicCapture, stopPlayback]
  );

  const unlockAndNarratePending = useCallback(
    async (fallbackSlide?: { slide: KeynoteSlide; index: number; total: number }) => {
      unlockAudioSync();
      const target = pendingSlideRef.current ?? fallbackSlide;
      if (!target) return false;
      return narrateSlide(target.slide, target.index, target.total);
    },
    [narrateSlide, unlockAudioSync]
  );

  const askNarratorText = useCallback(
    async (question: string, slideContext: string) => {
      const clean = question.trim();
      if (!clean) return;
      stopMicCapture();
      stopPlayback();
      setErrorMessage('');
      setLiveTranscript('');

      await ensureOutputAudioContext();
      try {
        setStatus('connecting');
        const ws = await ensureSocket();
        ws.send(
          JSON.stringify({
            type: 'live:ask_text',
            question: clean,
            slideContext,
            voiceName: voiceNameRef.current,
          })
        );
      } catch (err) {
        setStatus('error');
        setErrorMessage(
          err instanceof Error ? err.message : 'Erro ao enviar pergunta ao Google Live.'
        );
      }
    },
    [ensureOutputAudioContext, ensureSocket, stopMicCapture, stopPlayback]
  );

  const stopNarration = useCallback(() => {
    stopMicCapture();
    stopPlayback();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'live:stop' }));
    }
    setStatus('idle');
  }, [stopMicCapture, stopPlayback]);

  const toggleLiveMic = useCallback(async () => {
    if (micActiveRef.current) {
      stopNarration();
      return;
    }

    stopPlayback();
    setErrorMessage('');
    setLiveTranscript('Microfone ao vivo ativo — faça uma pergunta sobre Rust para o Google Live...');

    try {
      await ensureOutputAudioContext();
      const ws = await ensureSocket();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      inputAudioCtxRef.current = inputCtx;

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      micActiveRef.current = true;
      setMicActive(true);

      ws.send(JSON.stringify({ type: 'live:start_mic', voiceName: voiceNameRef.current }));

      processor.onaudioprocess = (e) => {
        if (!micActiveRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
          return;
        }
        const channelData = e.inputBuffer.getChannelData(0);
        const base64 = encodeFloat32ToPcm16Base64(channelData);
        wsRef.current.send(JSON.stringify({ type: 'live:audio_in', audio: base64 }));
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);
    } catch (err) {
      stopMicCapture();
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? `Microfone indisponível: ${err.message}`
          : 'Não foi possível ativar o microfone.'
      );
    }
  }, [ensureOutputAudioContext, ensureSocket, stopMicCapture, stopNarration, stopPlayback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMicCapture();
      stopPlayback();
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
        wsRef.current = null;
      }
      if (outputAudioCtxRef.current) {
        outputAudioCtxRef.current.close().catch(() => {});
        outputAudioCtxRef.current = null;
      }
    };
  }, [stopMicCapture, stopPlayback]);

  return {
    status,
    voiceName,
    setVoiceName,
    isMuted,
    toggleMute: () => setIsMuted((m) => !m),
    liveTranscript,
    errorMessage,
    audioLevel,
    micActive,
    serverConfigured,
    unlockAudioSync,
    narrateSlide,
    unlockAndNarratePending,
    askNarratorText,
    stopNarration,
    toggleLiveMic,
  };
}
