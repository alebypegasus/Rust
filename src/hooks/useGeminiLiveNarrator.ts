import { useState, useRef, useEffect, useCallback } from 'react';
import { useMotionValue } from 'motion/react';
import {
  buildSlideNarrationPrompt,
  decodePcm16Base64ToFloat32,
  downsampleFloat32Buffer,
  encodeFloat32ToPcm16Base64,
  computeNextChunkStartTime,
  type NarrationAudienceLevel,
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

type ActiveLiveMode = 'idle' | 'slide' | 'qa' | 'mic';

interface QueuedTranscriptItem {
  text: string;
  revealAt: number;
  reset: boolean;
  turnId: number;
}

interface UseGeminiLiveNarratorOptions {
  onTurnComplete?: () => void;
}

export function useGeminiLiveNarrator(options?: UseGeminiLiveNarratorOptions) {
  const [status, setStatus] = useState<LiveNarrationStatus>('idle');
  const [voiceName, setVoiceNameState] = useState<LiveVoiceName>('Zephyr');
  const [isMuted, setIsMuted] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [inputTranscript, setInputTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [micActive, setMicActive] = useState(false);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [liveModel, setLiveModel] = useState<string>('');

  // GPU MotionValue updated directly inside RAF -> ZERO React re-renders at 60fps!
  const audioLevelMV = useMotionValue(0);

  const wsRef = useRef<WebSocket | null>(null);
  const socketPromiseRef = useRef<Promise<WebSocket> | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const lastAudioStartAtRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const currentTurnIdRef = useRef(0);
  const activeModeRef = useRef<ActiveLiveMode>('idle');
  const statusRef = useRef<LiveNarrationStatus>('idle');
  const unmountingRef = useRef(false);
  const turnCompleteTimerRef = useRef<number | null>(null);
  const voiceNameRef = useRef<LiveVoiceName>('Zephyr');
  const isMutedRef = useRef(false);
  const onTurnCompleteRef = useRef(options?.onTurnComplete);
  const rafLevelRef = useRef(0);
  const pendingSlideRef = useRef<{
    slide: KeynoteSlide;
    index: number;
    total: number;
    audienceLevel?: NarrationAudienceLevel;
  } | null>(null);

  // Audio-clock synchronized transcript queue
  const transcriptQueueRef = useRef<QueuedTranscriptItem[]>([]);
  const transcriptTimerRef = useRef<number | null>(null);

  // Mic capture refs (16kHz PCM input)
  const micStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const micMuteGainRef = useRef<GainNode | null>(null);
  const micActiveRef = useRef(false);
  const micReadyRef = useRef(false);
  const nextOutputResetsRef = useRef(false);
  const nextInputResetsRef = useRef(false);

  const updateStatus = useCallback((next: LiveNarrationStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const setVoiceName = useCallback((next: LiveVoiceName) => {
    voiceNameRef.current = next;
    setVoiceNameState(next);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  const allocateClientTurnId = useCallback(() => {
    currentTurnIdRef.current += 1;
    return currentTurnIdRef.current;
  }, []);

  const clearTurnCompleteTimer = useCallback(() => {
    if (turnCompleteTimerRef.current !== null) {
      window.clearTimeout(turnCompleteTimerRef.current);
      turnCompleteTimerRef.current = null;
    }
  }, []);

  const clearTranscriptQueue = useCallback(() => {
    transcriptQueueRef.current = [];
    if (transcriptTimerRef.current !== null) {
      window.clearInterval(transcriptTimerRef.current);
      transcriptTimerRef.current = null;
    }
  }, []);

  const flushTranscriptQueue = useCallback(
    (forceAll = false) => {
      const queue = transcriptQueueRef.current;
      if (queue.length === 0) {
        if (transcriptTimerRef.current !== null) {
          window.clearInterval(transcriptTimerRef.current);
          transcriptTimerRef.current = null;
        }
        return;
      }

      const ctx = outputAudioCtxRef.current;
      const clockRunning = Boolean(ctx && ctx.state === 'running');
      const nowAudio = clockRunning && ctx ? ctx.currentTime : Infinity;

      const ready: QueuedTranscriptItem[] = [];
      const remaining: QueuedTranscriptItem[] = [];

      for (const item of queue) {
        if (item.turnId !== currentTurnIdRef.current) continue;
        if (forceAll || !clockRunning || nowAudio >= item.revealAt) {
          ready.push(item);
        } else {
          remaining.push(item);
        }
      }

      transcriptQueueRef.current = remaining;
      if (remaining.length === 0 && transcriptTimerRef.current !== null) {
        window.clearInterval(transcriptTimerRef.current);
        transcriptTimerRef.current = null;
      }

      if (ready.length > 0) {
        setLiveTranscript((prev) => {
          let acc = prev;
          for (const chunk of ready) {
            acc = chunk.reset ? chunk.text : acc ? `${acc}${chunk.text}` : chunk.text;
          }
          return acc;
        });
      }
    },
    []
  );

  const enqueueTranscriptChunk = useCallback(
    (text: string, turnId: number) => {
      const reset = nextOutputResetsRef.current;
      nextOutputResetsRef.current = false;

      const ctx = outputAudioCtxRef.current;
      const clockRunning = Boolean(ctx && ctx.state === 'running');
      // Reveal right when the corresponding buffered audio actually plays through speakers
      const targetRevealAt =
        clockRunning && ctx ? Math.max(ctx.currentTime, lastAudioStartAtRef.current - 0.12) : 0;

      if (!clockRunning || !ctx || targetRevealAt <= ctx.currentTime + 0.08) {
        setLiveTranscript((prev) => (reset ? text : prev ? `${prev}${text}` : text));
        return;
      }

      transcriptQueueRef.current.push({
        text,
        revealAt: targetRevealAt,
        reset,
        turnId,
      });

      if (transcriptTimerRef.current === null) {
        transcriptTimerRef.current = window.setInterval(() => {
          flushTranscriptQueue(false);
        }, 70);
      }
    },
    [flushTranscriptQueue]
  );

  useEffect(() => {
    onTurnCompleteRef.current = options?.onTurnComplete;
  }, [options?.onTurnComplete]);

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
        if (!active || !data) return;
        if (typeof data.configured === 'boolean') {
          setServerConfigured(data.configured);
        }
        if (typeof data.model === 'string') {
          setLiveModel(data.model);
        }
      })
      .catch(() => {
        if (active) setServerConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Zero-rerender GPU audio level meter loop (writes only to MotionValue)
  useEffect(() => {
    const dataArray = new Uint8Array(32);
    const tick = () => {
      const analyser = analyserRef.current;
      if (analyser && activeSourcesRef.current.size > 0 && !isMutedRef.current) {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const normalized = Math.min(1, sum / (dataArray.length * 110));
        audioLevelMV.set(normalized);
      } else {
        const cur = audioLevelMV.get();
        if (cur > 0.005) {
          audioLevelMV.set(cur * 0.78);
        } else if (cur !== 0) {
          audioLevelMV.set(0);
        }
      }
      rafLevelRef.current = window.requestAnimationFrame(tick);
    };
    rafLevelRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafLevelRef.current);
  }, [audioLevelMV]);

  const stopPlayback = useCallback(() => {
    clearTurnCompleteTimer();
    clearTranscriptQueue();
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    activeSourcesRef.current.clear();
    if (outputAudioCtxRef.current && outputAudioCtxRef.current.state !== 'closed') {
      const now = outputAudioCtxRef.current.currentTime;
      nextStartTimeRef.current = now;
      lastAudioStartAtRef.current = now;
    } else {
      nextStartTimeRef.current = 0;
      lastAudioStartAtRef.current = 0;
    }
    audioLevelMV.set(0);
  }, [audioLevelMV, clearTranscriptQueue, clearTurnCompleteTimer]);

  const stopMicCapture = useCallback(() => {
    micActiveRef.current = false;
    micReadyRef.current = false;
    setMicActive(false);
    if (processorRef.current) {
      try {
        processorRef.current.onaudioprocess = null;
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (micMuteGainRef.current) {
      try {
        micMuteGainRef.current.disconnect();
      } catch {
        // ignore
      }
      micMuteGainRef.current = null;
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

  const createOutputContextIfNeeded = useCallback(() => {
    if (!outputAudioCtxRef.current || outputAudioCtxRef.current.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      let ctx: AudioContext;
      try {
        ctx = new AudioCtx({ sampleRate: 24000 });
      } catch {
        ctx = new AudioCtx();
      }
      const gain = ctx.createGain();
      gain.gain.value = isMutedRef.current ? 0 : 1;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      outputAudioCtxRef.current = ctx;
      gainNodeRef.current = gain;
      analyserRef.current = analyser;
      nextStartTimeRef.current = ctx.currentTime;
      lastAudioStartAtRef.current = ctx.currentTime;
    }
    return outputAudioCtxRef.current;
  }, []);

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

  const ensureOutputAudioContext = useCallback(
    async (isAutoStart = false): Promise<'running' | 'suspended'> => {
      const ctx = createOutputContextIfNeeded();
      if (ctx.state === 'suspended') {
        try {
          await Promise.race([
            ctx.resume().catch(() => {}),
            new Promise<void>((resolve) => window.setTimeout(resolve, isAutoStart ? 220 : 1600)),
          ]);
        } catch {
          // Browser requires user gesture
        }
      }
      return ctx.state === 'running' ? 'running' : 'suspended';
    },
    [createOutputContextIfNeeded]
  );

  const schedulePcmChunk = useCallback((base64Pcm: string, sampleRate = 24000) => {
    const ctx = outputAudioCtxRef.current;
    const gain = gainNodeRef.current;
    if (!ctx || !gain || ctx.state === 'closed') return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const samples = decodePcm16Base64ToFloat32(base64Pcm);
    if (samples.length === 0) return;

    const safeRate =
      Number.isFinite(sampleRate) && sampleRate >= 8000 && sampleRate <= 96000 ? sampleRate : 24000;
    const buffer = ctx.createBuffer(1, samples.length, safeRate);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);

    const { startAt, nextAfter } = computeNextChunkStartTime(
      ctx.currentTime,
      nextStartTimeRef.current,
      buffer.duration
    );
    lastAudioStartAtRef.current = startAt;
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
      let opened = false;

      const timeout = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          ws.close();
          socketPromiseRef.current = null;
          reject(new Error('Tempo esgotado ao conectar ao narrador Google Live.'));
        }
      }, 10_000);

      ws.onopen = () => {
        opened = true;
        window.clearTimeout(timeout);
        socketPromiseRef.current = null;
        resolve(ws);
      };

      ws.onerror = () => {
        window.clearTimeout(timeout);
        if (!opened) {
          socketPromiseRef.current = null;
          reject(new Error('Não foi possível conectar ao serviço Google Live.'));
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            sampleRate?: number;
            text?: string;
            interim?: boolean;
            message?: string;
            turnId?: number;
            mode?: ActiveLiveMode;
          };

          if (typeof msg.turnId === 'number' && msg.turnId !== currentTurnIdRef.current) {
            return;
          }

          if (msg.type === 'live:connecting') {
            updateStatus('connecting');
            setErrorMessage('');
            return;
          }

          if (msg.type === 'live:speaking') {
            if (activeModeRef.current !== 'mic') {
              updateStatus('speaking');
            }
            return;
          }

          if (msg.type === 'live:mic_ready') {
            micReadyRef.current = true;
            updateStatus('mic_listening');
            return;
          }

          if (msg.type === 'live:audio' && msg.data) {
            if (activeModeRef.current !== 'mic') {
              updateStatus('speaking');
            }
            schedulePcmChunk(msg.data, msg.sampleRate ?? 24000);
            return;
          }

          if (msg.type === 'live:transcript' && msg.text) {
            enqueueTranscriptChunk(msg.text, currentTurnIdRef.current);
            return;
          }

          if (msg.type === 'live:input_transcript' && msg.text) {
            if (msg.interim) {
              setInputTranscript(msg.text);
            } else if (nextInputResetsRef.current) {
              nextInputResetsRef.current = false;
              setInputTranscript(msg.text);
              nextOutputResetsRef.current = true;
            } else {
              setInputTranscript((prev) => (prev ? `${prev}${msg.text}` : msg.text!));
            }
            return;
          }

          if (msg.type === 'live:interrupted') {
            stopPlayback();
            nextOutputResetsRef.current = true;
            return;
          }

          if (msg.type === 'live:turn_complete') {
            const ctx = outputAudioCtxRef.current;
            const remainingMs =
              ctx && ctx.state === 'running'
                ? Math.max(200, Math.round((nextStartTimeRef.current - ctx.currentTime) * 1000) + 220)
                : 250;
            const completedTurn = currentTurnIdRef.current;
            const completedMode = msg.mode ?? activeModeRef.current;

            clearTurnCompleteTimer();
            turnCompleteTimerRef.current = window.setTimeout(() => {
              turnCompleteTimerRef.current = null;
              if (currentTurnIdRef.current !== completedTurn) return;
              flushTranscriptQueue(true);

              if (completedMode === 'mic' || activeModeRef.current === 'mic') {
                nextOutputResetsRef.current = true;
                nextInputResetsRef.current = true;
                return;
              }

              updateStatus('completed');
              if (completedMode === 'slide') {
                onTurnCompleteRef.current?.();
              }
            }, remainingMs);
            return;
          }

          if (msg.type === 'live:stopped') {
            stopMicCapture();
            stopPlayback();
            activeModeRef.current = 'idle';
            updateStatus('idle');
            return;
          }

          if (msg.type === 'live:error') {
            stopMicCapture();
            stopPlayback();
            activeModeRef.current = 'idle';
            updateStatus('error');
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

        if (unmountingRef.current) return;
        const current = statusRef.current;
        if (current === 'connecting' || current === 'speaking' || current === 'mic_listening') {
          stopMicCapture();
          stopPlayback();
          activeModeRef.current = 'idle';
          updateStatus('error');
          setErrorMessage(
            'Conexão com o servidor Google Live encerrada. Clique em "Narrar Slide" para reconectar.'
          );
        }
      };
    });

    socketPromiseRef.current = promise;
    return promise;
  }, [
    clearTurnCompleteTimer,
    enqueueTranscriptChunk,
    flushTranscriptQueue,
    schedulePcmChunk,
    stopMicCapture,
    stopPlayback,
    updateStatus,
  ]);

  const narrateSlide = useCallback(
    async (
      slide: KeynoteSlide,
      slideIndex: number,
      totalSlides: number,
      opts?: {
        fromAutoStart?: boolean;
        voiceOverride?: LiveVoiceName;
        audienceLevel?: NarrationAudienceLevel;
      }
    ) => {
      stopMicCapture();
      stopPlayback();
      const turnId = allocateClientTurnId();
      const audienceLevel: NarrationAudienceLevel = opts?.audienceLevel ?? 'beginner';
      activeModeRef.current = 'slide';
      nextOutputResetsRef.current = false;
      nextInputResetsRef.current = false;
      setErrorMessage('');
      setLiveTranscript('');
      setInputTranscript('');
      pendingSlideRef.current = { slide, index: slideIndex, total: totalSlides, audienceLevel };

      const audioState = await ensureOutputAudioContext(Boolean(opts?.fromAutoStart));
      if (currentTurnIdRef.current !== turnId) return false;
      if (opts?.fromAutoStart && audioState !== 'running') {
        activeModeRef.current = 'idle';
        updateStatus('autoplay_blocked');
        return false;
      }

      try {
        updateStatus('connecting');
        const ws = await ensureSocket();
        if (currentTurnIdRef.current !== turnId) return false;

        const prompt = buildSlideNarrationPrompt(slide, slideIndex + 1, totalSlides, audienceLevel);
        ws.send(
          JSON.stringify({
            type: 'live:narrate',
            turnId,
            prompt,
            voiceName: opts?.voiceOverride ?? voiceNameRef.current,
            audienceLevel,
          })
        );
        return true;
      } catch (err) {
        if (currentTurnIdRef.current !== turnId) return false;
        activeModeRef.current = 'idle';
        if (opts?.fromAutoStart) {
          updateStatus('autoplay_blocked');
        } else {
          updateStatus('error');
          setErrorMessage(
            err instanceof Error ? err.message : 'Não foi possível iniciar a narração Google Live.'
          );
        }
        return false;
      }
    },
    [allocateClientTurnId, ensureOutputAudioContext, ensureSocket, stopMicCapture, stopPlayback, updateStatus]
  );

  const unlockAndNarratePending = useCallback(
    async (fallbackSlide?: {
      slide: KeynoteSlide;
      index: number;
      total: number;
      audienceLevel?: NarrationAudienceLevel;
    }) => {
      unlockAudioSync();
      const target = pendingSlideRef.current ?? fallbackSlide;
      if (!target) return false;
      return narrateSlide(target.slide, target.index, target.total, {
        audienceLevel: target.audienceLevel,
      });
    },
    [narrateSlide, unlockAudioSync]
  );

  const askNarratorText = useCallback(
    async (
      question: string,
      slideContext: string,
      audienceLevel: NarrationAudienceLevel = 'beginner'
    ) => {
      const clean = question.trim();
      if (!clean) return;
      stopMicCapture();
      stopPlayback();
      const turnId = allocateClientTurnId();
      activeModeRef.current = 'qa';
      nextOutputResetsRef.current = false;
      nextInputResetsRef.current = false;
      setErrorMessage('');
      setLiveTranscript('');
      setInputTranscript(clean);

      await ensureOutputAudioContext(false);
      if (currentTurnIdRef.current !== turnId) return;

      try {
        updateStatus('connecting');
        const ws = await ensureSocket();
        if (currentTurnIdRef.current !== turnId) return;

        ws.send(
          JSON.stringify({
            type: 'live:ask_text',
            turnId,
            question: clean,
            slideContext,
            voiceName: voiceNameRef.current,
            audienceLevel,
          })
        );
      } catch (err) {
        if (currentTurnIdRef.current !== turnId) return;
        activeModeRef.current = 'idle';
        updateStatus('error');
        setErrorMessage(
          err instanceof Error ? err.message : 'Erro ao enviar pergunta ao Google Live.'
        );
      }
    },
    [allocateClientTurnId, ensureOutputAudioContext, ensureSocket, stopMicCapture, stopPlayback, updateStatus]
  );

  const stopNarration = useCallback(() => {
    const wasMic = micActiveRef.current;
    const stopTurnId = allocateClientTurnId();
    activeModeRef.current = 'idle';
    stopMicCapture();
    stopPlayback();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      if (wasMic) {
        wsRef.current.send(JSON.stringify({ type: 'live:audio_stream_end' }));
      }
      wsRef.current.send(JSON.stringify({ type: 'live:stop', turnId: stopTurnId }));
    }
    updateStatus('idle');
  }, [allocateClientTurnId, stopMicCapture, stopPlayback, updateStatus]);

  const toggleLiveMic = useCallback(
    async (slideContext?: string, audienceLevel: NarrationAudienceLevel = 'beginner') => {
      if (micActiveRef.current) {
        stopNarration();
        return;
      }

      stopPlayback();
      const turnId = allocateClientTurnId();
      activeModeRef.current = 'mic';
      micReadyRef.current = false;
      nextOutputResetsRef.current = true;
      nextInputResetsRef.current = true;
      setErrorMessage('');
      setLiveTranscript('');
      setInputTranscript('');
      updateStatus('connecting');

      try {
        await ensureOutputAudioContext(false);
        const ws = await ensureSocket();
        if (currentTurnIdRef.current !== turnId) return;

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Navegador sem suporte a captura de microfone neste contexto.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
          },
        });

        if (currentTurnIdRef.current !== turnId) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }
        micStreamRef.current = stream;

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        let inputCtx: AudioContext;
        try {
          inputCtx = new AudioCtx({ sampleRate: 16000 });
        } catch {
          inputCtx = new AudioCtx();
        }
        inputAudioCtxRef.current = inputCtx;
        if (inputCtx.state === 'suspended') {
          await inputCtx.resume().catch(() => {});
        }

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        const muteGain = inputCtx.createGain();
        muteGain.gain.value = 0;

        processorRef.current = processor;
        micMuteGainRef.current = muteGain;

        micActiveRef.current = true;
        setMicActive(true);

        ws.send(
          JSON.stringify({
            type: 'live:start_mic',
            turnId,
            voiceName: voiceNameRef.current,
            slideContext: slideContext ?? '',
            audienceLevel,
          })
        );

        processor.onaudioprocess = (e) => {
          if (
            !micActiveRef.current ||
            !micReadyRef.current ||
            !wsRef.current ||
            wsRef.current.readyState !== WebSocket.OPEN
          ) {
            return;
          }
          const channelData = e.inputBuffer.getChannelData(0);
          const resampled = downsampleFloat32Buffer(channelData, inputCtx.sampleRate, 16000);
          const base64 = encodeFloat32ToPcm16Base64(resampled);
          wsRef.current.send(
            JSON.stringify({
              type: 'live:audio_in',
              audio: base64,
              sampleRate: 16000,
            })
          );
        };

        source.connect(processor);
        processor.connect(muteGain);
        muteGain.connect(inputCtx.destination);
      } catch (err) {
        if (currentTurnIdRef.current !== turnId) return;
        stopMicCapture();
        activeModeRef.current = 'idle';
        updateStatus('error');
        setErrorMessage(
          err instanceof Error
            ? `Microfone indisponível: ${err.message}`
            : 'Não foi possível ativar o microfone.'
        );
      }
    },
    [allocateClientTurnId, ensureOutputAudioContext, ensureSocket, stopMicCapture, stopNarration, stopPlayback, updateStatus]
  );

  // Cleanup on unmount
  useEffect(() => {
    unmountingRef.current = false;
    return () => {
      unmountingRef.current = true;
      clearTurnCompleteTimer();
      clearTranscriptQueue();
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
  }, [clearTranscriptQueue, clearTurnCompleteTimer, stopMicCapture, stopPlayback]);

  return {
    status,
    voiceName,
    setVoiceName,
    isMuted,
    toggleMute,
    liveTranscript,
    inputTranscript,
    errorMessage,
    audioLevelMV,
    micActive,
    serverConfigured,
    liveModel,
    unlockAudioSync,
    narrateSlide,
    unlockAndNarratePending,
    askNarratorText,
    stopNarration,
    toggleLiveMic,
  };
}
