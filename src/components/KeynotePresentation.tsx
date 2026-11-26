import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Sound,
  ExportSquare,
} from 'iconsax-react';
import { KEYNOTE_SLIDES } from '../data/keynoteSlides';
import { clampSlideIndex, computePresentationProgress } from '../utils/presentationLogic';
import { useGeminiLiveNarrator, type LiveVoiceName } from '../hooks/useGeminiLiveNarrator';
import { useClassroom } from '../context/ClassroomContext';
import { KeynoteSlideVisuals } from './KeynoteSlideVisuals';
import { InlineCodeText } from './InlineCodeText';

interface KeynotePresentationProps {
  onCompletePresentation: () => void;
}

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 56 : -56,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -56 : 56,
    opacity: 0,
    scale: 0.985,
  }),
};

const EQUALIZER_WEIGHTS = [0.45, 0.8, 1.0, 0.72, 0.92, 0.55, 0.85, 0.6];

export function KeynotePresentation({ onCompletePresentation }: KeynotePresentationProps) {
  const { theme, toggleTheme } = useClassroom();
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [qaOpen, setQaOpen] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(false);
  const [qaInput, setQaInput] = useState('');

  const totalSlides = KEYNOTE_SLIDES.length;
  const slide = KEYNOTE_SLIDES[slideIdx] ?? KEYNOTE_SLIDES[0];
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

  const handleTurnComplete = useCallback(() => {
    if (autoAdvanceRef.current && slideIdxRef.current < totalSlides - 1) {
      setDirection(1);
      setSlideIdx((prev) => clampSlideIndex(prev + 1, totalSlides));
    }
  }, [totalSlides]);

  const narrator = useGeminiLiveNarrator({
    onTurnComplete: handleTurnComplete,
  });

  // Trigger Google Gemini Live narration on slide open & slide change when enabled
  const hasAttemptedInitialRef = useRef(false);
  useEffect(() => {
    if (!narrationEnabled) return;
    const isInitial = !hasAttemptedInitialRef.current;
    hasAttemptedInitialRef.current = true;
    narrator.narrateSlide(slide, slideIdx, totalSlides, { fromAutoStart: isInitial });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx, narrationEnabled]);

  const goToSlide = useCallback(
    (targetIdx: number) => {
      narrator.unlockAudioSync();
      const clamped = clampSlideIndex(targetIdx, totalSlides);
      if (clamped === slideIdx) return;
      setDirection(clamped > slideIdx ? 1 : -1);
      setSlideIdx(clamped);
    },
    [narrator, slideIdx, totalSlides]
  );

  const goNext = useCallback(() => {
    narrator.unlockAudioSync();
    if (slideIdx < totalSlides - 1) {
      goToSlide(slideIdx + 1);
    } else {
      narrator.stopNarration();
      onCompletePresentation();
    }
  }, [goToSlide, narrator, onCompletePresentation, slideIdx, totalSlides]);

  const goPrev = useCallback(() => {
    narrator.unlockAudioSync();
    if (slideIdx > 0) {
      goToSlide(slideIdx - 1);
    }
  }, [goToSlide, narrator, slideIdx]);

  // Keyboard shortcuts for presenter (ignore when typing in Q&A input)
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
        narrator.toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, narrator]);

  const handleTogglePlayNarration = async () => {
    narrator.unlockAudioSync();
    if (narrator.status === 'speaking' || narrator.status === 'connecting') {
      setNarrationEnabled(false);
      narrator.stopNarration();
      return;
    }
    setNarrationEnabled(true);
    await narrator.narrateSlide(slide, slideIdx, totalSlides);
  };

  const handleUnlockAudio = async () => {
    narrator.unlockAudioSync();
    setNarrationEnabled(true);
    await narrator.unlockAndNarratePending({ slide, index: slideIdx, total: totalSlides });
  };

  const handleVoiceChange = (nextVoice: LiveVoiceName) => {
    narrator.unlockAudioSync();
    narrator.setVoiceName(nextVoice);
    if (narrator.status === 'speaking' || narrator.status === 'connecting') {
      window.setTimeout(() => {
        void narrator.narrateSlide(slide, slideIdx, totalSlides);
      }, 30);
    }
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim()) return;
    narrator.unlockAudioSync();
    const q = qaInput.trim();
    setQaInput('');
    await narrator.askNarratorText(q, `${slide.title} — ${slide.subtitle}`);
  };

  const handleEnterRustLab = () => {
    narrator.stopNarration();
    onCompletePresentation();
  };

  const isNarratingNow = narrator.status === 'speaking' || narrator.status === 'connecting';

  const statusLabel = (() => {
    switch (narrator.status) {
      case 'connecting':
        return 'Conectando ao Google Live...';
      case 'speaking':
        return `Narrando ao vivo · Voz ${narrator.voiceName}`;
      case 'mic_listening':
        return 'Microfone ao vivo ativo — pode perguntar!';
      case 'completed':
        return 'Narração do slide concluída';
      case 'autoplay_blocked':
        return 'Áudio pronto — clique para iniciar a narração Google Live';
      case 'error':
        return 'Narração Google Live indisponível';
      default:
        return 'Narração Google Live pausada';
    }
  })();

  return (
    <div
      data-testid="keynote-presentation"
      className="relative min-h-screen flex flex-col justify-between overflow-x-clip bg-[#F6F6F7] text-[#111318] dark:bg-[#090A0D] dark:text-[#F4F4F5] transition-colors duration-200"
    >
      {/* Animated Ambient Lighting Orbs (GPU transform/opacity only) */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: (slideIdx % 3) * 40 - 40,
          y: (slideIdx % 2) * 24 - 12,
          opacity: 0.9,
        }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed -top-32 left-1/2 -translate-x-1/2 w-[820px] h-[420px] rounded-full bg-[#EA580C]/14 dark:bg-[#EA580C]/18 blur-[120px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: -(slideIdx % 3) * 30,
          opacity: 0.7,
        }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed -bottom-40 right-0 w-[520px] h-[360px] rounded-full bg-zinc-400/12 dark:bg-[#EA580C]/10 blur-[110px]"
      />

      {/* TOP PRESENTER BAR (3 Clean Zones) */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3">
        <div className="max-w-7xl mx-auto liquid-glass rounded-2xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className="w-6 h-6 text-[#EA580C]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <circle cx="16" cy="16" r="10.5" />
              <circle cx="16" cy="16" r="4.2" />
              <path d="M16 2.5v3M16 26.5v3M2.5 16h3M26.5 16h3M6.4 6.4l2.2 2.2M23.4 23.4l2.2 2.2M25.6 6.4l-2.2 2.2M8.6 23.4l-2.2 2.2" />
            </svg>
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-zinc-950 dark:text-white whitespace-nowrap">
              RustLab
            </span>
          </div>

          {/* Zone 2: Slide Progress Rail */}
          <nav
            aria-label="Navegação dos slides da apresentação"
            className="hidden md:flex items-center gap-1.5 min-w-0"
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
                  className={`relative px-2.5 py-1.5 rounded-xl font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#EA580C]"
                    />
                  )}
                  <span className="relative z-10">{s.number}</span>
                </button>
              );
            })}
            <span className="ml-2 font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
              {progress}%
            </span>
          </nav>

          {/* Zone 3: Theme + Jump to Full RustLab */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/6 dark:hover:bg-white/10 transition-colors"
            >
              {theme === 'dark' ? <Sun1 size={18} /> : <Moon size={18} />}
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleEnterRustLab}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
            >
              <span>Abrir RustLab</span>
              <ExportSquare size={14} />
            </motion.button>
          </div>
        </div>

        {/* Continuous Framer Motion progress line */}
        <div className="max-w-7xl mx-auto mt-2 px-1">
          <div className="h-1 rounded-full bg-zinc-200/80 dark:bg-zinc-800/80 overflow-hidden">
            <motion.div
              animate={{ scaleX: progress / 100 }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              style={{ transformOrigin: '0% 50%' }}
              className="h-full w-full bg-[#EA580C]"
            />
          </div>
        </div>
      </header>

      {/* MAIN ANIMATED KEYNOTE STAGE */}
      <main className="relative z-10 flex-1 flex items-center py-2.5 sm:py-3 px-4 sm:px-6">
        <div className="w-full max-w-7xl mx-auto space-y-2.5">
          {/* Autoplay Unlock Banner when browser suspends audio on first load */}
          <AnimatePresence>
            {narrator.status === 'autoplay_blocked' && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="liquid-glass rounded-2xl px-4 py-2.5 border border-[#EA580C]/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                  <Sound size={20} variant="Bold" className="text-[#EA580C] shrink-0" />
                  <span>
                    A narração ao vivo do <strong>Google Live</strong> está pronta para apresentar este slide para sua turma.
                  </span>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleUnlockAudio}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-md shadow-[#EA580C]/25"
                >
                  <VolumeHigh size={15} variant="Bold" />
                  <span>Ativar Narração Google Live</span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Animated Slide Content */}
          <AnimatePresence mode="wait" custom={direction}>
            <motion.article
              key={slide.id}
              custom={direction}
              variants={SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="liquid-glass rounded-3xl p-4 sm:p-5 lg:p-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
                {/* LEFT COLUMN: Deeply Explanatory Structured Slide Copy */}
                <div className="lg:col-span-6 min-w-0 space-y-3.5">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05, duration: 0.35 }}
                  >
                    <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FB923C] mb-1.5">
                      <span>Slide {slide.number} / 0{totalSlides}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{slide.chapter}</span>
                    </div>
                    <h1 className="font-display font-bold text-2xl sm:text-[34px] leading-[1.1] tracking-tight text-zinc-950 dark:text-white text-balance">
                      {slide.title}
                    </h1>
                    <p className="mt-2.5 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {slide.subtitle}
                    </p>
                  </motion.div>

                  {/* Staggered Key Points */}
                  <ul className="space-y-2.5">
                    {slide.keyPoints.map((kp, i) => (
                      <motion.li
                        key={kp.label}
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.12 + i * 0.08, type: 'spring', stiffness: 300, damping: 26 }}
                        className="flex items-start gap-2.5 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed"
                      >
                        <TickCircle size={17} variant="Bold" className="text-[#EA580C] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-zinc-950 dark:text-white">
                            <InlineCodeText text={kp.label} />:{' '}
                          </strong>
                          <InlineCodeText text={kp.detail} />
                        </span>
                      </motion.li>
                    ))}
                  </ul>

                  {/* Classroom Analogy */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.34, duration: 0.35 }}
                    className="p-3.5 rounded-2xl liquid-surface space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                      <MagicStar size={15} variant="Bold" />
                      <span>{slide.analogyTitle}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      <InlineCodeText text={slide.analogyText} />
                    </p>
                  </motion.div>
                </div>

                {/* RIGHT COLUMN: Interactive Motion Visual + Code Showcase */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.14, type: 'spring', stiffness: 260, damping: 26 }}
                  className="lg:col-span-6 min-w-0 space-y-3"
                >
                  <KeynoteSlideVisuals
                    type={slide.visualType}
                    onEnterRustLab={handleEnterRustLab}
                  />

                  <div className="rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 bg-[#111318]">
                    <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between gap-2 text-xs text-zinc-300">
                      <span className="flex items-center gap-2 font-medium min-w-0">
                        <Code1 size={15} className="text-[#FB923C] shrink-0" />
                        <span className="truncate">{slide.codeTitle}</span>
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500 shrink-0">main.rs</span>
                    </div>
                    <pre className="p-3 text-xs font-mono text-zinc-100 overflow-x-auto leading-snug rust-scroll">
                      <code>{slide.code}</code>
                    </pre>
                  </div>
                </motion.div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </main>

      {/* BOTTOM GOOGLE LIVE NARRATION & SLIDE NAVIGATION DOCK */}
      <footer className="relative z-20 px-3 sm:px-6 pb-4">
        <div className="max-w-7xl mx-auto liquid-glass rounded-2xl p-3.5 sm:p-4 space-y-3">
          {/* Live Caption / Transcript + Equalizer */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-200/80 dark:border-white/10">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Animated Audio Equalizer Bars */}
              <div
                aria-hidden="true"
                className="flex items-center gap-0.5 h-7 px-2.5 rounded-xl bg-zinc-900/5 dark:bg-white/6 shrink-0"
              >
                {EQUALIZER_WEIGHTS.map((weight, i) => {
                  const activeScale =
                    narrator.status === 'speaking'
                      ? Math.max(0.22, Math.min(1, narrator.audioLevel * weight * 1.45 + 0.18))
                      : narrator.status === 'connecting' || narrator.status === 'mic_listening'
                      ? 0.45
                      : 0.18;
                  return (
                    <motion.span
                      key={i}
                      animate={{ scaleY: activeScale }}
                      transition={{ duration: 0.12 }}
                      style={{ transformOrigin: '50% 50%' }}
                      className={`w-1 h-5 rounded-full ${
                        narrator.status === 'error'
                          ? 'bg-red-500'
                          : isNarratingNow || narrator.status === 'mic_listening'
                          ? 'bg-[#EA580C]'
                          : 'bg-zinc-400 dark:bg-zinc-600'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="text-[#C2410C] dark:text-[#FB923C]">Google Live · Narração</span>
                  <span aria-hidden="true" className="text-zinc-400">·</span>
                  <span className="text-zinc-600 dark:text-zinc-300">{statusLabel}</span>
                </div>
                <p className="text-xs text-zinc-700 dark:text-zinc-300 truncate mt-0.5">
                  {narrator.errorMessage
                    ? narrator.errorMessage
                    : narrator.liveTranscript || slide.presenterNote}
                </p>
              </div>
            </div>

            {/* Voice selector & Live Q&A trigger */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="sr-only" htmlFor="live-voice-select">
                Voz do narrador Google Live
              </label>
              <select
                id="live-voice-select"
                value={narrator.voiceName}
                onChange={(e) => handleVoiceChange(e.target.value as LiveVoiceName)}
                className="px-2.5 py-1.5 rounded-xl liquid-surface text-xs font-medium text-zinc-800 dark:text-zinc-200 focus-visible:outline-2 focus-visible:outline-[#EA580C]"
              >
                <option value="Zephyr">Voz: Zephyr</option>
                <option value="Kore">Voz: Kore</option>
                <option value="Puck">Voz: Puck</option>
                <option value="Fenrir">Voz: Fenrir</option>
                <option value="Charon">Voz: Charon</option>
              </select>

              <button
                type="button"
                onClick={() => setAutoAdvance((v) => !v)}
                aria-pressed={autoAdvance}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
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
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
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
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  qaOpen
                    ? 'bg-[#EA580C]/15 text-[#C2410C] dark:text-[#FB923C] border border-[#EA580C]/40'
                    : 'liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50'
                }`}
              >
                Perguntar ao Vivo
              </button>
            </div>
          </div>

          {/* Expandable Presenter Script / Subtitles Panel */}
          <AnimatePresence>
            {scriptOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="p-3.5 rounded-xl liquid-surface border border-[#EA580C]/25 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#C2410C] dark:text-[#FB923C]">
                  <span>Roteiro da Narração · Slide {slide.number}</span>
                  <span className="font-mono text-zinc-500 dark:text-zinc-400">Fala do apresentador / Google Live</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                  {slide.narrationScript}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Optional Expandable Live Q&A Bar for Professor / Classmates */}
          <AnimatePresence>
            {qaOpen && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleAskSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pb-2"
              >
                <input
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  placeholder="Digite uma dúvida do professor ou da turma para o Google Live responder por voz..."
                  aria-label="Pergunta para o narrador Google Live"
                  className="flex-1 px-3.5 py-2 rounded-xl liquid-surface text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-[#EA580C]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap"
                  >
                    <Send2 size={14} />
                    <span>Perguntar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      narrator.unlockAudioSync();
                      void narrator.toggleLiveMic();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${
                      narrator.micActive
                        ? 'bg-red-600 text-white'
                        : 'liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50'
                    }`}
                  >
                    {narrator.micActive ? <MicrophoneSlash size={15} /> : <Microphone2 size={15} />}
                    <span>{narrator.micActive ? 'Parar Mic' : 'Falar no Mic'}</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Main Playback & Slide Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Audio Controls */}
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleTogglePlayNarration}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap"
              >
                {isNarratingNow ? <Pause size={15} variant="Bold" /> : <Play size={15} variant="Bold" />}
                <span>{isNarratingNow ? 'Pausar Voz' : 'Narrar Slide'}</span>
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  setNarrationEnabled(true);
                  narrator.narrateSlide(slide, slideIdx, totalSlides);
                }}
                aria-label="Repetir narração deste slide"
                title="Repetir narração"
                className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#EA580C]/50"
              >
                <Refresh size={15} />
              </button>

              <button
                type="button"
                onClick={narrator.toggleMute}
                aria-label={narrator.isMuted ? 'Ativar som' : 'Silenciar narração'}
                title={narrator.isMuted ? 'Ativar som' : 'Silenciar'}
                className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#EA580C]/50"
              >
                {narrator.isMuted ? <VolumeSlash size={16} /> : <VolumeHigh size={16} />}
              </button>
            </div>

            {/* Mobile slide counter */}
            <span className="md:hidden font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              Slide {slideIdx + 1}/{totalSlides}
            </span>

            {/* Slide Prev / Next or Launch RustLab */}
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={goPrev}
                disabled={slideIdx === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 disabled:opacity-40 hover:border-[#EA580C]/50 whitespace-nowrap"
              >
                <ArrowLeft2 size={15} />
                <span>Anterior</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={goNext}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  isLastSlide
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25'
                    : 'bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white'
                }`}
              >
                <span>{isLastSlide ? 'Abrir Sistema RustLab Completo' : 'Próximo Slide'}</span>
                <ArrowRight2 size={15} />
              </motion.button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
