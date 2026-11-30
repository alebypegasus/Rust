import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft2,
  ArrowRight2,
  Play,
  Pause,
  Refresh,
  VolumeHigh,
  VolumeSlash,
  Microphone2,
  MicrophoneSlash,
  MagicStar,
  TickCircle,
  Code1,
  Sun1,
  Moon,
  Send2,
  ExportSquare,
  LampCharge,
  CloseCircle,
  Book1,
  Cpu,
} from 'iconsax-react';
import { KEYNOTE_SLIDES } from '../data/keynoteSlides';
import { clampSlideIndex, computePresentationProgress } from '../utils/presentationLogic';
import {
  detectActiveNarrationCue,
  getSlideCues,
  highlightCueInTranscript,
} from '../utils/narrationSync';
import { useGeminiLiveNarrator, type LiveVoiceName } from '../hooks/useGeminiLiveNarrator';
import { useClassroom } from '../context/ClassroomContext';
import { KeynoteSlideVisuals } from './KeynoteSlideVisuals';
import { InlineCodeText } from './InlineCodeText';
import { LiveEqualizer, RUST_SPRING } from './MotionReveal';

interface KeynotePresentationProps {
  onCompletePresentation: () => void;
  onOpenHistory?: () => void;
}

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 56 : -56,
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -56 : 56,
    opacity: 0,
    scale: 0.98,
  }),
};

export function KeynotePresentation({
  onCompletePresentation,
  onOpenHistory,
}: KeynotePresentationProps) {
  const {
    theme,
    toggleTheme,
    audienceLevel,
    setAudienceLevel,
    openGlossaryWithTerm,
  } = useClassroom();
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [qaOpen, setQaOpen] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(false);
  const [qaInput, setQaInput] = useState('');
  const [pinnedCueId, setPinnedCueId] = useState<string | null>(null);

  const isBeginner = audienceLevel === 'beginner';
  const totalSlides = KEYNOTE_SLIDES.length;
  const totalSlidesLabel = String(totalSlides).padStart(2, '0');
  const slide = KEYNOTE_SLIDES[slideIdx] ?? KEYNOTE_SLIDES[0];
  const slideCues = useMemo(() => getSlideCues(slide.id), [slide.id]);
  const progress = computePresentationProgress(slideIdx, totalSlides);
  const isLastSlide = slideIdx === totalSlides - 1;

  const slideIdxRef = useRef(slideIdx);
  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    slideIdxRef.current = slideIdx;
  }, [slideIdx]);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  useEffect(() => {
    setPinnedCueId(null);
  }, [slide.id]);

  const handleTurnComplete = useCallback(() => {
    if (autoAdvanceRef.current && slideIdxRef.current < totalSlides - 1) {
      setDirection(1);
      setSlideIdx((prev) => clampSlideIndex(prev + 1, totalSlides));
    }
  }, [totalSlides]);

  const narrator = useGeminiLiveNarrator({
    onTurnComplete: handleTurnComplete,
  });

  // Live narration cue detection (runs against audio-clock-synced transcript)
  const detectedCue = useMemo(
    () =>
      detectActiveNarrationCue(slide.id, narrator.liveTranscript, {
        allowGlobalFallback: true,
      }),
    [slide.id, narrator.liveTranscript]
  );

  // Follow newly narrated concept automatically while voice is active
  const prevDetectedCueIdRef = useRef<string | null>(null);
  useEffect(() => {
    const nextId = detectedCue?.id ?? null;
    if (nextId && nextId !== prevDetectedCueIdRef.current) {
      prevDetectedCueIdRef.current = nextId;
      if (narrator.status === 'speaking' || narrator.status === 'mic_listening') {
        setPinnedCueId(null);
      }
    } else if (!nextId) {
      prevDetectedCueIdRef.current = null;
    }
  }, [detectedCue?.id, narrator.status]);

  const pinnedCue = useMemo(
    () => (pinnedCueId ? slideCues.find((c) => c.id === pinnedCueId) ?? null : null),
    [pinnedCueId, slideCues]
  );

  // Calm by default: only spotlight when Gemini Live speaks a matching term OR user selects a concept chip!
  const activeCue = pinnedCue ?? detectedCue ?? null;
  const isLiveAutoTracking = !pinnedCue && Boolean(detectedCue);

  const highlightedTranscriptSegments = useMemo(
    () => highlightCueInTranscript(narrator.liveTranscript, activeCue),
    [narrator.liveTranscript, activeCue]
  );

  const codeLines = useMemo(() => slide.code.split('\n'), [slide.code]);
  const highlightedCodeLineSet = useMemo(
    () => new Set(activeCue?.codeLines ?? []),
    [activeCue?.codeLines]
  );
  const codeLineRangeLabel = useMemo(() => {
    if (!activeCue?.codeLines || activeCue.codeLines.length === 0) return '';
    const sorted = [...activeCue.codeLines].sort((a, b) => a - b);
    return sorted.length === 1
      ? `Linha ${sorted[0]}`
      : `Linhas ${sorted[0]}–${sorted[sorted.length - 1]}`;
  }, [activeCue?.codeLines]);

  // Trigger Google Gemini Live narration on slide open & slide change when enabled
  const hasAttemptedInitialRef = useRef(false);
  const skipNextNarrationEffectRef = useRef(false);
  useEffect(() => {
    if (!narrationEnabled) return;
    if (skipNextNarrationEffectRef.current) {
      skipNextNarrationEffectRef.current = false;
      return;
    }
    const isInitial = !hasAttemptedInitialRef.current;
    hasAttemptedInitialRef.current = true;
    void narrator.narrateSlide(slide, slideIdx, totalSlides, {
      fromAutoStart: isInitial,
      audienceLevel,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx, narrationEnabled]);

  const { unlockAudioSync, stopNarration, toggleMute } = narrator;

  const goToSlide = useCallback(
    (targetIdx: number) => {
      unlockAudioSync();
      const clamped = clampSlideIndex(targetIdx, totalSlides);
      if (clamped === slideIdx) return;
      setDirection(clamped > slideIdx ? 1 : -1);
      setSlideIdx(clamped);
    },
    [slideIdx, totalSlides, unlockAudioSync]
  );

  const goNext = useCallback(() => {
    unlockAudioSync();
    if (slideIdx < totalSlides - 1) {
      goToSlide(slideIdx + 1);
    } else {
      stopNarration();
      onCompletePresentation();
    }
  }, [goToSlide, onCompletePresentation, slideIdx, stopNarration, totalSlides, unlockAudioSync]);

  const goPrev = useCallback(() => {
    unlockAudioSync();
    if (slideIdx > 0) {
      goToSlide(slideIdx - 1);
    }
  }, [goToSlide, slideIdx, unlockAudioSync]);

  // Touch-only swipe navigation (never interferes with desktop mouse text selection!)
  const touchStartRef = useRef<{ x: number; y: number; blocked: boolean } | null>(null);
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const target = e.target as HTMLElement | null;
    const blocked = Boolean(
      target?.closest('pre, code, input, textarea, select, button, [data-no-swipe="true"]')
    );
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      blocked,
    };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || start.blocked || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < -64 && slideIdx < totalSlides - 1) {
        goToSlide(slideIdx + 1);
      } else if (dx > 64 && slideIdx > 0) {
        goToSlide(slideIdx - 1);
      }
    },
    [goToSlide, slideIdx, totalSlides]
  );

  // Keyboard shortcuts (stable deps — never re-attaches on audio frames!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, toggleMute]);

  const handleTogglePlayNarration = async () => {
    narrator.unlockAudioSync();
    if (narrator.status === 'speaking' || narrator.status === 'connecting') {
      setNarrationEnabled(false);
      narrator.stopNarration();
      return;
    }
    if (!narrationEnabled) {
      skipNextNarrationEffectRef.current = true;
      setNarrationEnabled(true);
    }
    if (narrator.status === 'autoplay_blocked') {
      await narrator.unlockAndNarratePending({
        slide,
        index: slideIdx,
        total: totalSlides,
        audienceLevel,
      });
      return;
    }
    await narrator.narrateSlide(slide, slideIdx, totalSlides, { audienceLevel });
  };

  const handleVoiceChange = (nextVoice: LiveVoiceName) => {
    narrator.unlockAudioSync();
    narrator.setVoiceName(nextVoice);
    if (narrator.status === 'speaking' || narrator.status === 'connecting') {
      void narrator.narrateSlide(slide, slideIdx, totalSlides, {
        voiceOverride: nextVoice,
        audienceLevel,
      });
    }
  };

  const handleAudienceChange = (nextLevel: 'beginner' | 'advanced') => {
    if (nextLevel === audienceLevel) return;
    setAudienceLevel(nextLevel);
    if (narrator.status === 'speaking' || narrator.status === 'connecting') {
      narrator.unlockAudioSync();
      void narrator.narrateSlide(slide, slideIdx, totalSlides, {
        audienceLevel: nextLevel,
      });
    }
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim()) return;
    narrator.unlockAudioSync();
    const q = qaInput.trim();
    setQaInput('');
    await narrator.askNarratorText(q, `${slide.title} — ${slide.subtitle}`, audienceLevel);
  };

  const handleEnterRustLab = () => {
    narrator.stopNarration();
    onCompletePresentation();
  };

  const isNarratingNow = narrator.status === 'speaking' || narrator.status === 'connecting';
  const isLiveVoiceActive =
    narrator.status === 'speaking' || narrator.status === 'mic_listening';

  const statusLabel = (() => {
    switch (narrator.status) {
      case 'connecting':
        return 'Conectando ao Google Live...';
      case 'speaking':
        return `Narrando · ${narrator.voiceName}`;
      case 'mic_listening':
        return 'Microfone ativo — pode falar!';
      case 'completed':
        return 'Narração concluída';
      case 'autoplay_blocked':
        return 'Clique em "Ativar Voz" para narrar ao vivo';
      case 'error':
        return 'Google Live indisponível';
      default:
        return 'Narração pausada';
    }
  })();

  const primaryPlayLabel = isNarratingNow
    ? 'Pausar'
    : narrator.status === 'autoplay_blocked'
    ? 'Ativar Voz'
    : 'Narrar Slide';

  return (
    <div
      data-testid="keynote-presentation"
      className="relative min-h-[100dvh] flex flex-col justify-between overflow-x-clip bg-[#F6F6F7] text-[#111318] dark:bg-[#090A0D] dark:text-[#F4F4F5] transition-colors duration-200"
    >
      {/* Subtle Ambient Lighting Orbs (pure slide-based motion, zero 60fps React re-renders) */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: (slideIdx % 3) * 48 - 48,
          y: (slideIdx % 2) * 20 - 10,
        }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed -top-36 left-1/2 -translate-x-1/2 w-[min(1000px,95vw)] h-[380px] rounded-full bg-[#EA580C]/14 dark:bg-[#EA580C]/18 blur-[125px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: -(slideIdx % 3) * 36 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed -bottom-44 right-0 w-[min(680px,80vw)] h-[320px] rounded-full bg-zinc-400/12 dark:bg-[#EA580C]/10 blur-[110px]"
      />

      {/* COMPACT TOP PRESENTER BAR */}
      <header className="sticky top-0 z-30 pt-2 sm:pt-2.5">
        <div className="rust-container">
          <div className="liquid-glass rounded-2xl px-3 sm:px-5 h-12 flex items-center justify-between gap-2 sm:gap-5">
            {/* Brand */}
            <div className="flex items-center gap-2 shrink-0">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                className={`w-5 h-5 sm:w-6 sm:h-6 text-[#EA580C] ${
                  isLiveVoiceActive ? 'animate-[spin_14s_linear_infinite]' : ''
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
              >
                <circle cx="16" cy="16" r="10.5" />
                <circle cx="16" cy="16" r="4.2" />
                <path d="M16 2.5v3M16 26.5v3M2.5 16h3M26.5 16h3M6.4 6.4l2.2 2.2M23.4 23.4l2.2 2.2M25.6 6.4l-2.2 2.2M8.6 23.4l-2.2 2.2" />
              </svg>
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-zinc-950 dark:text-white whitespace-nowrap">
                RustLab
              </span>
            </div>

            {/* Desktop / Tablet Slide Progress Rail */}
            <nav
              aria-label="Navegação dos slides da apresentação"
              className="hidden md:flex items-center gap-0.5 lg:gap-1 min-w-0"
            >
              {KEYNOTE_SLIDES.map((s, idx) => {
                const active = idx === slideIdx;
                const visited = idx < slideIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Ir para slide ${s.number}: ${s.title}`}
                    aria-current={active ? 'step' : undefined}
                    title={`${s.number} · ${s.chapter}`}
                    className={`relative px-2 py-1 rounded-lg font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white'
                        : visited
                        ? 'text-[#C2410C] dark:text-[#FB923C] hover:bg-zinc-900/5 dark:hover:bg-white/8'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-slide-pill"
                        transition={RUST_SPRING}
                        className="absolute inset-0 rounded-lg bg-[#EA580C]"
                      />
                    )}
                    <span className="relative z-10">{s.number}</span>
                  </button>
                );
              })}
              <span className="ml-1.5 hidden xl:inline font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                {progress}%
              </span>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Desktop Audience Depth Segmented Control */}
              <div
                className="hidden xl:inline-flex p-0.5 rounded-xl bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800"
                role="group"
                aria-label="Nível da explicação"
              >
                <button
                  type="button"
                  onClick={() => handleAudienceChange('beginner')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    isBeginner
                      ? 'bg-[#EA580C] text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <LampCharge size={12} variant="Bold" />
                  <span>Simples</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAudienceChange('advanced')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    !isBeginner
                      ? 'bg-[#EA580C] text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Cpu size={12} variant="Bold" />
                  <span>Avançado</span>
                </button>
              </div>

              {/* Desktop / Tablet History & Glossary Buttons */}
              {onOpenHistory && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    narrator.stopNarration();
                    onOpenHistory();
                  }}
                  title="Abrir página completa da História do Rust (2006–Hoje)"
                  className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 whitespace-nowrap"
                >
                  <MagicStar size={14} className="text-[#EA580C]" />
                  <span>História</span>
                </motion.button>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => openGlossaryWithTerm('')}
                title="Abrir Glossário Interativo A–Z"
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 whitespace-nowrap"
              >
                <Book1 size={14} className="text-[#EA580C]" />
                <span>Glossário</span>
              </motion.button>

              {narrator.status === 'autoplay_blocked' && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleTogglePlayNarration}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap shadow-sm shadow-[#EA580C]/25"
                >
                  <VolumeHigh size={14} variant="Bold" />
                  <span>Ativar Voz</span>
                </motion.button>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/6 dark:hover:bg-white/10 transition-colors"
              >
                {theme === 'dark' ? <Sun1 size={17} /> : <Moon size={17} />}
              </button>

              <button
                type="button"
                onClick={handleEnterRustLab}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
              >
                <span>Abrir RustLab</span>
                <ExportSquare size={13} />
              </button>
            </div>
          </div>

          {/* Mobile compact numbered slide rail (all 10 slides in crisp 5×2 grid on phones, 10×1 on sm!) */}
          <nav
            aria-label="Navegação móvel dos slides"
            className="grid grid-cols-5 sm:grid-cols-10 gap-1 mt-1.5 md:hidden"
          >
            {KEYNOTE_SLIDES.map((s, idx) => {
              const active = idx === slideIdx;
              const visited = idx < slideIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Slide ${s.number}: ${s.title}`}
                  aria-current={active ? 'step' : undefined}
                  className={`py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : visited
                      ? 'bg-[#EA580C]/15 text-[#C2410C] dark:text-[#FB923C]'
                      : 'liquid-surface text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {s.number}
                </button>
              );
            })}
          </nav>

          {/* Thin progress line */}
          <div className="mt-1.5">
            <div className="h-[3px] rounded-full bg-zinc-200/80 dark:bg-zinc-800/80 overflow-hidden">
              <motion.div
                animate={{ scaleX: progress / 100 }}
                transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FB923C]"
              />
            </div>
          </div>
        </div>
      </header>

      {/* MAIN EDGE-TO-EDGE SINGLE-SCREEN KEYNOTE STAGE */}
      <main
        className="relative z-10 flex-1 flex items-center py-2 sm:py-3"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="rust-container">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.article
              key={slide.id}
              custom={direction}
              variants={SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="liquid-glass rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 xl:gap-9 items-start">
                {/* LEFT COLUMN: Title + Interactive Term Chips + Contextual Explainer + Key Points + Analogy */}
                <div className="lg:col-span-6 min-w-0 space-y-3">
                  {/* Slide Title */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03, ...RUST_SPRING }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FB923C]">
                        <span>
                          Slide {slide.number} / {totalSlidesLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">{slide.chapter}</span>
                      </div>

                      {/* Compact Depth & Glossary controls on Tablet / Mobile (<xl) */}
                      <div className="flex xl:hidden items-center gap-1.5">
                        <div className="inline-flex p-0.5 rounded-lg bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800">
                          <button
                            type="button"
                            onClick={() => handleAudienceChange('beginner')}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              isBeginner
                                ? 'bg-[#EA580C] text-white'
                                : 'text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            Simples
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAudienceChange('advanced')}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              !isBeginner
                                ? 'bg-[#EA580C] text-white'
                                : 'text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            Avançado
                          </button>
                        </div>
                        {onOpenHistory && (
                          <button
                            type="button"
                            onClick={() => {
                              narrator.stopNarration();
                              onOpenHistory();
                            }}
                            className="lg:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-lg liquid-surface text-[10px] font-semibold text-zinc-700 dark:text-zinc-200"
                          >
                            <MagicStar size={11} className="text-[#EA580C]" />
                            <span>História</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openGlossaryWithTerm('')}
                          className="lg:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-lg liquid-surface text-[10px] font-semibold text-zinc-700 dark:text-zinc-200"
                        >
                          <Book1 size={11} className="text-[#EA580C]" />
                          <span>Glossário</span>
                        </button>
                      </div>
                    </div>
                    <h1 className="font-display font-bold text-xl sm:text-2xl lg:text-[28px] xl:text-[32px] leading-[1.12] tracking-tight text-zinc-950 dark:text-white text-balance">
                      {slide.title}
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {slide.subtitle}
                    </p>
                  </motion.div>

                  {/* Interactive Concept Chips — flex-wrap so NOTHING is ever clipped on any screen! */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-0.5 flex items-center gap-1">
                        <LampCharge size={13} className="text-[#EA580C]" />
                        <span>Conceitos:</span>
                      </span>
                      {slideCues.map((cue) => {
                        const isActive = activeCue?.id === cue.id;
                        return (
                          <motion.button
                            key={cue.id}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() =>
                              setPinnedCueId((prev) => (prev === cue.id ? null : cue.id))
                            }
                            aria-pressed={isActive}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                              isActive
                                ? 'bg-[#EA580C] text-white shadow-sm shadow-[#EA580C]/25'
                                : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/50'
                            }`}
                          >
                            {cue.chipLabel}
                          </motion.button>
                        );
                      })}
                      {!activeCue && (
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:inline">
                          · toque para explorar ou ative a voz
                        </span>
                      )}
                    </div>

                    {/* Unified Contextual Term Explainer (only shown when actively narrated OR clicked — zero Frankenstein mismatch!) */}
                    <AnimatePresence mode="wait">
                      {activeCue && (
                        <motion.section
                          key={activeCue.id}
                          aria-label="Explicador ao vivo do termo narrado"
                          initial={{ opacity: 0, y: -6, scale: 0.99 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.99 }}
                          transition={RUST_SPRING}
                          className="p-3 rounded-xl bg-[#EA580C]/[0.09] dark:bg-[#EA580C]/[0.12] border border-[#EA580C]/40 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#EA580C] text-white text-[10px] font-semibold shrink-0">
                                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                {isLiveAutoTracking && isLiveVoiceActive
                                  ? 'Falando agora'
                                  : 'Explicando termo'}
                              </span>
                              <span className="font-display font-bold text-xs sm:text-sm text-zinc-950 dark:text-white truncate">
                                {activeCue.term}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-200/80 dark:bg-white/10 text-zinc-700 dark:text-zinc-300">
                                {activeCue.badge}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => openGlossaryWithTerm(activeCue.chipLabel)}
                                className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-[#C2410C] dark:text-[#FB923C] hover:underline"
                              >
                                Glossário
                              </button>
                              {pinnedCue && (
                                <button
                                  type="button"
                                  onClick={() => setPinnedCueId(null)}
                                  aria-label="Fechar explicação do termo"
                                  title="Limpar seleção"
                                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white shrink-0"
                                >
                                  <CloseCircle size={15} />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
                            <InlineCodeText text={activeCue.simpleExplanation} />
                          </p>
                          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 italic">
                            {!isBeginner && activeCue.advancedNote ? (
                              <>
                                <strong className="not-italic text-[#C2410C] dark:text-[#FB923C]">
                                  Engenharia:{' '}
                                </strong>
                                <InlineCodeText text={activeCue.advancedNote} />
                              </>
                            ) : (
                              <>Em resumo: {activeCue.metaphor}</>
                            )}
                          </p>
                        </motion.section>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Key Points — clean contained highlight (zero overflowing layoutId bars!) */}
                  <ul className="space-y-2">
                    {slide.keyPoints.map((kp, i) => {
                      const isPointed = activeCue?.keyPointIndex === i;
                      const matchingCue = slideCues.find((c) => c.keyPointIndex === i);
                      return (
                        <motion.li
                          key={kp.label}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.06 + i * 0.05, ...RUST_SPRING }}
                          onClick={() => {
                            if (matchingCue) {
                              setPinnedCueId((prev) =>
                                prev === matchingCue.id ? null : matchingCue.id
                              );
                            }
                          }}
                          className={`overflow-hidden rounded-xl px-3 py-2.5 border transition-all duration-200 ${
                            matchingCue ? 'cursor-pointer' : ''
                          } ${
                            isPointed
                              ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/14 border-[#EA580C]/55 border-l-[3px] border-l-[#EA580C]'
                              : 'bg-white/45 dark:bg-white/[0.025] border-zinc-200/70 dark:border-white/[0.06] hover:border-[#EA580C]/35'
                          }`}
                        >
                          <div className="flex items-start gap-2 text-xs sm:text-[13px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
                            <TickCircle
                              size={16}
                              variant="Bold"
                              className="text-[#EA580C] shrink-0 mt-0.5"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <strong className="text-zinc-950 dark:text-white">
                                  <InlineCodeText text={kp.label} />
                                </strong>
                                {isPointed && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#EA580C]/20 text-[#C2410C] dark:text-[#FDBA74] text-[10px] font-semibold">
                                    {isLiveVoiceActive ? 'Em foco na voz' : 'Em foco'}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                                <InlineCodeText
                                  text={!isBeginner && kp.advancedDetail ? kp.advancedDetail : kp.detail}
                                />
                              </p>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>

                  {/* Classroom Analogy */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22, ...RUST_SPRING }}
                    className={`p-3 rounded-xl liquid-surface space-y-1 border transition-all duration-200 ${
                      activeCue?.highlightAnalogy
                        ? 'border-[#EA580C]/55 ring-1 ring-[#EA580C]/30'
                        : 'border-zinc-200/70 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                        {isBeginner ? (
                          <MagicStar size={14} variant="Bold" />
                        ) : (
                          <Cpu size={14} variant="Bold" />
                        )}
                        <span>{isBeginner ? slide.analogyTitle : 'Resumo de Engenharia'}</span>
                      </div>
                      {activeCue?.highlightAnalogy && (
                        <span className="text-[10px] font-semibold text-[#C2410C] dark:text-[#FDBA74]">
                          {isBeginner ? 'Analogia em foco' : 'Síntese em foco'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      <InlineCodeText text={isBeginner ? slide.analogyText : slide.advancedSummary} />
                    </p>
                  </motion.div>
                </div>

                {/* RIGHT COLUMN: Narration-Synced Visual Simulator + Clean Line-Tracking Code */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, ...RUST_SPRING }}
                  className="lg:col-span-6 min-w-0 space-y-3"
                >
                  <KeynoteSlideVisuals
                    type={slide.visualType}
                    onEnterRustLab={handleEnterRustLab}
                    activeVisualCue={activeCue?.visualCue ?? null}
                    audienceLevel={audienceLevel}
                  />

                  {/* Code Showcase (only highlights lines when the concept genuinely matches those lines) */}
                  <div
                    className={`rounded-2xl overflow-hidden border bg-[#111318] transition-colors ${
                      highlightedCodeLineSet.size > 0
                        ? 'border-[#EA580C]/50'
                        : 'border-zinc-200/80 dark:border-zinc-800'
                    }`}
                  >
                    <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between gap-2 text-xs text-zinc-300">
                      <span className="flex items-center gap-2 font-medium min-w-0">
                        <Code1 size={14} className="text-[#FB923C] shrink-0" />
                        <span className="truncate">{slide.codeTitle}</span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {codeLineRangeLabel && (
                          <span className="px-2 py-0.5 rounded bg-[#EA580C]/20 text-[#FDBA74] font-mono text-[10px] font-semibold">
                            {codeLineRangeLabel}
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-zinc-500">main.rs</span>
                      </div>
                    </div>
                    <div className="p-3 text-xs font-mono overflow-x-auto leading-snug rust-scroll">
                      {codeLines.map((lineText, idx) => {
                        const lineNum = idx + 1;
                        const isHighlighted = highlightedCodeLineSet.has(lineNum);
                        return (
                          <div
                            key={`${slide.id}-line-${lineNum}`}
                            className={`flex items-center gap-3 px-2 py-0.5 rounded min-w-max border-l-2 transition-colors duration-200 ${
                              isHighlighted
                                ? 'bg-[#EA580C]/20 border-[#EA580C] text-white font-medium'
                                : 'border-transparent text-zinc-300'
                            }`}
                          >
                            <span
                              className={`select-none w-4 text-right shrink-0 tabular-nums ${
                                isHighlighted ? 'text-[#FB923C] font-bold' : 'text-zinc-600'
                              }`}
                            >
                              {lineNum}
                            </span>
                            <span className="whitespace-pre">{lineText || ' '}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </main>

      {/* COMPACT BOTTOM DOCK — Single Row on Desktop, Clean 2-Row on Mobile */}
      <footer className="relative z-20 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-0.5">
        <div className="rust-container">
          <div className="liquid-glass rounded-2xl p-2.5 sm:px-4 sm:py-3 space-y-2.5">
            {/* Expandable Presenter Script Panel */}
            <AnimatePresence>
              {scriptOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={RUST_SPRING}
                  className="overflow-hidden"
                >
                  <div className="p-3 rounded-xl liquid-surface border border-[#EA580C]/25 space-y-1 mb-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#C2410C] dark:text-[#FB923C]">
                      <span>
                        Roteiro · Slide {slide.number} ({isBeginner ? 'Modo Simples' : 'Modo Avançado'})
                      </span>
                      <span className="font-mono text-zinc-500 dark:text-zinc-400">Google Live</span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                      {!isBeginner && slide.advancedNarrationScript
                        ? slide.advancedNarrationScript
                        : slide.narrationScript}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Expandable Live Q&A Bar */}
            <AnimatePresence>
              {qaOpen && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={RUST_SPRING}
                  onSubmit={handleAskSubmit}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pb-1">
                    <input
                      type="text"
                      value={qaInput}
                      onChange={(e) => setQaInput(e.target.value)}
                      placeholder="Pergunte ao Google Live sobre Rust (responde por voz)..."
                      aria-label="Pergunta para o narrador Google Live"
                      className="flex-1 px-3 py-2 rounded-xl liquid-surface text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-[#EA580C]"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="submit"
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap"
                      >
                        <Send2 size={14} />
                        <span>Perguntar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          narrator.unlockAudioSync();
                          void narrator.toggleLiveMic(`${slide.title} — ${slide.subtitle}`, audienceLevel);
                        }}
                        className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${
                          narrator.micActive
                            ? 'bg-red-600 text-white'
                            : 'liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50'
                        }`}
                      >
                        {narrator.micActive ? <MicrophoneSlash size={14} /> : <Microphone2 size={14} />}
                        <span>{narrator.micActive ? 'Parar Mic' : 'Mic ao Vivo'}</span>
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Primary Dock Bar: Live Caption + All Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 lg:gap-4">
              {/* Live Equalizer + Synchronized Caption */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <LiveEqualizer level={narrator.audioLevelMV} status={narrator.status} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    <span className="text-[#C2410C] dark:text-[#FB923C] whitespace-nowrap">
                      Google Live
                    </span>
                    <span aria-hidden="true" className="text-zinc-400">
                      ·
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-300 truncate">{statusLabel}</span>
                  </div>
                  <p
                    title={
                      narrator.errorMessage ||
                      narrator.liveTranscript ||
                      narrator.inputTranscript ||
                      slide.presenterNote
                    }
                    className={`text-xs line-clamp-2 mt-0.5 leading-snug ${
                      narrator.errorMessage
                        ? 'text-red-600 dark:text-red-400 font-medium'
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {narrator.errorMessage ? (
                      narrator.errorMessage
                    ) : narrator.liveTranscript ? (
                      highlightedTranscriptSegments.map((seg, idx) =>
                        seg.highlighted ? (
                          <mark
                            key={idx}
                            className="bg-[#EA580C]/20 text-[#C2410C] dark:text-[#FDBA74] font-semibold px-0.5 rounded"
                          >
                            {seg.text}
                          </mark>
                        ) : (
                          <React.Fragment key={idx}>{seg.text}</React.Fragment>
                        )
                      )
                    ) : narrator.inputTranscript ? (
                      `Você: ${narrator.inputTranscript}`
                    ) : narrator.status === 'mic_listening' ? (
                      'Microfone ao vivo ativo — faça uma pergunta sobre Rust...'
                    ) : narrator.serverConfigured === false ? (
                      'Configure GEMINI_API_KEY no arquivo .env e reinicie o servidor.'
                    ) : (
                      slide.presenterNote
                    )}
                  </p>
                </div>
              </div>

              {/* Compact Unified Controls Row */}
              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-1.5 sm:gap-2 shrink-0">
                {/* Audio Play / Repeat / Mute */}
                <div className="flex items-center gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={handleTogglePlayNarration}
                    className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap"
                  >
                    {isNarratingNow ? (
                      <Pause size={14} variant="Bold" />
                    ) : (
                      <Play size={14} variant="Bold" />
                    )}
                    <span>{primaryPlayLabel}</span>
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => {
                      narrator.unlockAudioSync();
                      if (!narrationEnabled) {
                        skipNextNarrationEffectRef.current = true;
                        setNarrationEnabled(true);
                      }
                      void narrator.narrateSlide(slide, slideIdx, totalSlides, { audienceLevel });
                    }}
                    aria-label="Repetir narração deste slide"
                    title="Repetir narração"
                    className="w-8 h-8 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#EA580C]/50"
                  >
                    <Refresh size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={narrator.toggleMute}
                    aria-label={narrator.isMuted ? 'Ativar som' : 'Silenciar narração'}
                    title={narrator.isMuted ? 'Ativar som' : 'Silenciar'}
                    className="w-8 h-8 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#EA580C]/50"
                  >
                    {narrator.isMuted ? <VolumeSlash size={15} /> : <VolumeHigh size={15} />}
                  </button>
                </div>

                {/* Voice / Auto / Script / Q&A */}
                <div className="flex items-center gap-1.5">
                  <label className="sr-only" htmlFor="live-voice-select">
                    Voz do narrador Google Live
                  </label>
                  <select
                    id="live-voice-select"
                    value={narrator.voiceName}
                    onChange={(e) => handleVoiceChange(e.target.value as LiveVoiceName)}
                    className="hidden sm:block px-2 py-1.5 rounded-xl liquid-surface text-xs font-medium text-zinc-800 dark:text-zinc-200 focus-visible:outline-2 focus-visible:outline-[#EA580C]"
                  >
                    <option value="Zephyr">Zephyr</option>
                    <option value="Kore">Kore</option>
                    <option value="Puck">Puck</option>
                    <option value="Fenrir">Fenrir</option>
                    <option value="Charon">Charon</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setAutoAdvance((v) => !v)}
                    aria-pressed={autoAdvance}
                    title="Avançar slide automaticamente ao terminar narração"
                    className={`hidden xl:inline-flex px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      autoAdvance
                        ? 'bg-[#EA580C]/15 text-[#C2410C] dark:text-[#FB923C] border border-[#EA580C]/40'
                        : 'liquid-surface text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {autoAdvance ? 'Auto-avanço: ON' : 'Auto-avanço: OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setScriptOpen((v) => !v);
                      setQaOpen(false);
                    }}
                    aria-expanded={scriptOpen}
                    className={`px-2.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      scriptOpen
                        ? 'bg-[#EA580C]/15 text-[#C2410C] dark:text-[#FB923C] border border-[#EA580C]/40'
                        : 'liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50'
                    }`}
                  >
                    Roteiro
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setQaOpen((v) => !v);
                      setScriptOpen(false);
                    }}
                    aria-expanded={qaOpen}
                    className={`px-2.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      qaOpen
                        ? 'bg-[#EA580C]/15 text-[#C2410C] dark:text-[#FB923C] border border-[#EA580C]/40'
                        : 'liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50'
                    }`}
                  >
                    Perguntar
                  </button>
                </div>

                {/* Slide Prev / Next */}
                <div className="flex items-center gap-1.5 ml-auto lg:ml-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={slideIdx === 0}
                    aria-label="Slide anterior"
                    className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 disabled:opacity-40 hover:border-[#EA580C]/50 whitespace-nowrap"
                  >
                    <ArrowLeft2 size={14} />
                    <span className="hidden sm:inline">Anterior</span>
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    className={`inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                      isLastSlide
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white'
                    }`}
                  >
                    <span>{isLastSlide ? 'Abrir RustLab' : 'Próximo'}</span>
                    <ArrowRight2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
