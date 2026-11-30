import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight2,
  Book1,
  Code1,
  Cpu,
  ExportSquare,
  LampCharge,
  MagicStar,
  Moon,
  PresentionChart,
  ShieldTick,
  Sun1,
  TickCircle,
} from 'iconsax-react';
import {
  CODE_EVOLUTION_ERAS,
  RUST_HISTORY_CHAPTERS,
  RUST_HISTORY_HERO_STATS,
  RUST_ORIGINS_TRIVIA,
  type CodeEvolutionEra,
} from '../data/rustHistoryData';
import { useClassroom } from '../context/ClassroomContext';
import { InlineCodeText } from './InlineCodeText';
import {
  AnimatedCounter,
  MotionReveal,
  RUST_EASE,
  RUST_SPRING,
  RUST_SPRING_SNAPPY,
  ScrollParallax,
  ScrollProgressBar,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from './MotionReveal';

interface RustHistoryPageProps {
  onOpenPresentation: () => void;
  onOpenPortal: () => void;
}

export function RustHistoryPage({
  onOpenPresentation,
  onOpenPortal,
}: RustHistoryPageProps) {
  const {
    theme,
    toggleTheme,
    audienceLevel,
    setAudienceLevel,
    openGlossaryWithTerm,
  } = useClassroom();

  const [selectedCodeEra, setSelectedCodeEra] = useState<CodeEvolutionEra['id']>('modern');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 70%', 'end 80%'],
  });
  const smoothTimelineScaleY = useSpring(timelineProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const isBeginner = audienceLevel === 'beginner';
  const activeCodeEra =
    CODE_EVOLUTION_ERAS.find((e) => e.id === selectedCodeEra) ?? CODE_EVOLUTION_ERAS[2];

  return (
    <div
      data-testid="rust-history-page"
      className="min-h-screen overflow-x-clip bg-[#F6F6F7] text-[#111318] dark:bg-[#090A0D] dark:text-[#F4F4F5] transition-colors duration-200"
    >
      <ScrollProgressBar />

      {/* Ambient Floating Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[min(1200px,95vw)] h-[420px] rounded-full bg-[#EA580C]/14 dark:bg-[#EA580C]/18 blur-[135px]"
      />

      {/* Sticky Edge-to-Edge Navigation Bar */}
      <header className="sticky top-0 z-40 pt-3">
        <div className="rust-container">
          <div className="liquid-glass rounded-2xl px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand */}
            <div className="flex items-center gap-2.5 shrink-0">
              <motion.svg
                whileHover={{ rotate: 90 }}
                transition={RUST_SPRING}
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
              </motion.svg>
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-zinc-950 dark:text-white whitespace-nowrap">
                RustLab
              </span>
            </div>

            {/* Center View Switcher (Slides · História · Portal) */}
            <nav
              aria-label="Alternar página principal"
              className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-900/90 border border-zinc-300/60 dark:border-zinc-800"
            >
              <button
                type="button"
                onClick={onOpenPresentation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <PresentionChart size={14} className="text-[#EA580C]" />
                <span>Slides (10)</span>
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EA580C] text-white shadow-xs whitespace-nowrap">
                <Book1 size={14} variant="Bold" />
                <span>História do Rust</span>
              </span>
              <button
                type="button"
                onClick={onOpenPortal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <ExportSquare size={14} />
                <span>Portal RustLab</span>
              </button>
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                className="hidden lg:inline-flex p-0.5 rounded-xl bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800"
                role="group"
                aria-label="Nível da história"
              >
                <button
                  type="button"
                  onClick={() => setAudienceLevel('beginner')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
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
                  onClick={() => setAudienceLevel('advanced')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                    !isBeginner
                      ? 'bg-[#EA580C] text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Cpu size={12} variant="Bold" />
                  <span>Avançado</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => openGlossaryWithTerm('')}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 whitespace-nowrap"
              >
                <Book1 size={14} className="text-[#EA580C]" />
                <span>Glossário</span>
              </button>

              <motion.button
                type="button"
                whileHover={{ rotate: 12, scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/6 dark:hover:bg-white/10 transition-colors shrink-0"
              >
                {theme === 'dark' ? <Sun1 size={18} /> : <Moon size={18} />}
              </motion.button>

              <button
                type="button"
                onClick={onOpenPortal}
                className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap"
              >
                <span>Portal</span>
                <ExportSquare size={13} />
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Utility Strip (<lg) */}
          <div className="flex lg:hidden items-center justify-between gap-1.5 mt-2">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="md:hidden flex-1 py-2 px-2.5 rounded-xl liquid-surface text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <PresentionChart size={14} className="text-[#EA580C] shrink-0" />
              <span>Slides</span>
            </button>
            <button
              type="button"
              onClick={() => setAudienceLevel(isBeginner ? 'advanced' : 'beginner')}
              className="flex-1 py-2 px-2.5 rounded-xl bg-[#EA580C]/15 border border-[#EA580C]/35 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {isBeginner ? <LampCharge size={14} className="shrink-0" /> : <Cpu size={14} className="shrink-0" />}
              <span>{isBeginner ? 'Simples' : 'Avançado'}</span>
            </button>
            <button
              type="button"
              onClick={() => openGlossaryWithTerm('')}
              className="flex-1 py-2 px-2.5 rounded-xl liquid-surface text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Book1 size={14} className="text-[#EA580C] shrink-0" />
              <span>Glossário</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 pb-20">
        {/* HERO SECTION — FULL EDGE-TO-EDGE */}
        <section className="pt-8 sm:pt-12 pb-12 sm:pb-16">
          <div className="rust-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: RUST_EASE }}
                className="lg:col-span-6 space-y-5"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EA580C]/12 border border-[#EA580C]/30 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                  <ShieldTick size={14} variant="Bold" />
                  <span>Crônica Completa · 2006 até Hoje</span>
                </div>

                <h1 className="font-display font-bold text-3xl sm:text-5xl xl:text-[3.6rem] leading-[1.06] tracking-tight text-zinc-950 dark:text-white text-balance">
                  A História do Rust: de um elevador quebrado ao coração do Linux
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {isBeginner
                    ? 'Descubra de forma simples e envolvente como um incômodo do dia a dia em 2006 deu origem à linguagem mais admirada da computação moderna — hoje protegendo celulares, nuvens e milhões de servidores.'
                    : 'A evolução arquitetural de 20 anos: da inspiração em Cyclone e OCaml ao abandono do Garbage Collector pré-1.0, Non-Lexical Lifetimes, Rust Foundation e adoção oficial no Kernel Linux 6.1+.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    href="#linha-do-tempo"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold shadow-lg shadow-[#EA580C]/25 transition-colors"
                  >
                    <span>Explorar os 9 Capítulos</span>
                    <ArrowRight2 size={16} />
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    href="#maquina-do-tempo"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl liquid-glass text-zinc-900 dark:text-zinc-100 hover:border-[#EA580C]/50 text-sm font-semibold transition-colors"
                  >
                    <Code1 size={16} className="text-[#EA580C]" />
                    <span>Evolução do Código (2012 → Hoje)</span>
                  </motion.a>
                </div>

                {/* Animated Historical KPI Counters */}
                <StaggerContainer className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                  {RUST_HISTORY_HERO_STATS.map((st) => (
                    <StaggerItem key={st.label}>
                      <SpotlightCard className="p-3.5 rounded-2xl liquid-surface border border-zinc-200/80 dark:border-white/10 h-full">
                        <div className="font-display font-bold text-2xl sm:text-3xl text-[#EA580C]">
                          <AnimatedCounter to={st.value} suffix={st.suffix} />
                        </div>
                        <div className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-snug">
                          {st.label}
                        </div>
                      </SpotlightCard>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              </motion.div>

              {/* Editorial Hero Artwork with Scroll Parallax */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: RUST_EASE }}
                className="lg:col-span-6"
              >
                <ScrollParallax offset={18}>
                  <div className="relative rounded-3xl overflow-hidden border border-zinc-200/80 dark:border-white/10 shadow-2xl aspect-[16/10] bg-zinc-950">
                    {!heroImgFailed ? (
                      <img
                        src="/src/assets/images/rust_history_hero.jpg"
                        alt="Ilustração editorial representando a evolução de 20 anos do Rust de projetos mecânicos de 2006 aos kernels modernos"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-400 text-sm font-mono">
                        Rust Chronicle · 2006 — 2026+
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-5 sm:p-6 flex flex-col justify-end">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#FB923C]">
                        <span>2006 · VANCOUVER → HOJE · INFRAESTRUTURA GLOBAL</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
                          9 Capítulos Interativos
                        </span>
                      </div>
                      <p className="text-sm sm:text-base font-medium text-zinc-100 mt-1">
                        Duas décadas provando que velocidade extrema e segurança de memória podem viver juntas.
                      </p>
                    </div>
                  </div>
                </ScrollParallax>
              </motion.div>
            </div>
          </div>
        </section>

        {/* QUICK-JUMP ERA RIBBON */}
        <section className="pb-8">
          <div className="rust-container">
            <div className="p-3 sm:p-4 rounded-2xl liquid-glass flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-1">
                Ir direto para o marco:
              </span>
              {RUST_HISTORY_CHAPTERS.map((ch) => (
                <motion.a
                  key={ch.id}
                  href={`#${ch.id}`}
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={RUST_SPRING_SNAPPY}
                  className="px-3 py-1.5 rounded-xl liquid-surface text-xs font-mono font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/55 hover:text-[#C2410C] dark:hover:text-[#FB923C] transition-colors"
                >
                  {ch.yearTag}
                </motion.a>
              ))}
            </div>
          </div>
        </section>

        {/* SCROLL-LINKED TIMELINE (2006 -> 2026+) */}
        <section id="linha-do-tempo" className="py-8 sm:py-12">
          <div className="rust-container">
            <div ref={timelineRef} className="relative">
              {/* Background static spine */}
              <div
                aria-hidden="true"
                className="absolute left-4 lg:left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-full bg-zinc-200 dark:bg-zinc-800/90"
              />
              {/* Scroll-driven luminous copper spine */}
              <motion.div
                aria-hidden="true"
                style={{ scaleY: smoothTimelineScaleY, transformOrigin: '50% 0%' }}
                className="absolute left-4 lg:left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#C2410C] via-[#EA580C] to-emerald-400 shadow-[0_0_16px_rgba(234,88,12,0.65)]"
              />

              <div className="space-y-8 sm:space-y-12">
                {RUST_HISTORY_CHAPTERS.map((ch, idx) => {
                  const isLeft = idx % 2 === 0;
                  return (
                    <div
                      key={ch.id}
                      id={ch.id}
                      className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-start scroll-mt-24"
                    >
                      {/* Center/Left Glowing Year Node */}
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={RUST_SPRING}
                        className="absolute left-4 lg:left-1/2 top-6 -translate-x-1/2 z-20 w-8 h-8 rounded-full bg-[#EA580C] text-white font-mono text-[11px] font-bold flex items-center justify-center shadow-lg shadow-[#EA580C]/40 ring-4 ring-[#F6F6F7] dark:ring-[#090A0D]"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </motion.div>

                      {/* Card Placement (Alternating left/right on Desktop, clean indented column on Tablet/Mobile) */}
                      <div
                        className={`pl-12 lg:pl-0 ${
                          isLeft
                            ? 'lg:col-span-6 lg:pr-10'
                            : 'lg:col-start-7 lg:col-span-6 lg:pl-10'
                        }`}
                      >
                        <MotionReveal direction={isLeft ? 'left' : 'right'}>
                          <SpotlightCard className="rounded-3xl liquid-glass border border-zinc-200/80 dark:border-white/10 hover:border-[#EA580C]/45 transition-colors">
                            {ch.image && (
                              <div className="relative aspect-[16/6.2] overflow-hidden bg-zinc-950 border-b border-zinc-200/70 dark:border-white/10">
                                <img
                                  src={ch.image}
                                  alt={ch.imageAlt ?? ch.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                              </div>
                            )}

                            <div className="p-5 sm:p-6 space-y-3.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white font-mono text-xs font-bold">
                                    {ch.yearTag}
                                  </span>
                                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                                    {ch.era}
                                  </span>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-[#EA580C]/12 border border-[#EA580C]/25 text-[11px] font-semibold text-[#C2410C] dark:text-[#FB923C]">
                                  {ch.badge}
                                </span>
                              </div>

                              <div>
                                <h2 className="font-display font-bold text-xl sm:text-2xl text-zinc-950 dark:text-white leading-tight">
                                  {ch.title}
                                </h2>
                                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                                  {ch.subtitle}
                                </p>
                              </div>

                              <AnimatePresence mode="wait">
                                <motion.p
                                  key={`${ch.id}-${audienceLevel}`}
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -5 }}
                                  transition={{ duration: 0.2 }}
                                  className="text-sm sm:text-[15px] text-zinc-700 dark:text-zinc-200 leading-relaxed"
                                >
                                  <InlineCodeText
                                    text={isBeginner ? ch.beginnerStory : ch.advancedStory}
                                  />
                                </motion.p>
                              </AnimatePresence>

                              <div className="p-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/25 flex items-start gap-2">
                                <TickCircle
                                  size={16}
                                  variant="Bold"
                                  className="text-emerald-500 shrink-0 mt-0.5"
                                />
                                <span className="text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                  <InlineCodeText text={ch.milestoneHighlight} />
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {ch.keyPeopleOrProjects.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-300"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </SpotlightCard>
                        </MotionReveal>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CODE TIME MACHINE: RUST 2012 -> 2015 -> TODAY */}
        <section
          id="maquina-do-tempo"
          className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80 scroll-mt-24"
        >
          <div className="rust-container space-y-6">
            <MotionReveal>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C]/12 border border-[#EA580C]/25 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                    <Code1 size={14} variant="Bold" />
                    <span>Máquina do Tempo do Código</span>
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-4xl text-zinc-950 dark:text-white">
                    Como a sintaxe do Rust evoluiu de 2012 até hoje
                  </h2>
                  <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300">
                    Compare como era programar em Rust na fase experimental (quando ainda existia Garbage Collector!) até a elegância da edição atual.
                  </p>
                </div>

                {/* Gliding layoutId Era Selector */}
                <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl liquid-surface border border-zinc-200/80 dark:border-zinc-800 self-start lg:self-auto">
                  {CODE_EVOLUTION_ERAS.map((era) => {
                    const active = era.id === selectedCodeEra;
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => setSelectedCodeEra(era.id)}
                        className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'text-white'
                            : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="history-code-era-pill"
                            transition={RUST_SPRING}
                            className="absolute inset-0 rounded-xl bg-[#EA580C]"
                          />
                        )}
                        <span className="relative z-10">{era.eraLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </MotionReveal>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCodeEra.id}
                initial={{ opacity: 0, y: 14, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.99 }}
                transition={RUST_SPRING}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
              >
                <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 bg-[#111318] flex flex-col">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
                    <span className="font-display font-bold text-white">{activeCodeEra.title}</span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#EA580C]/20 text-[#FB923C] font-mono font-semibold">
                      {activeCodeEra.badge}
                    </span>
                  </div>
                  <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-zinc-200 overflow-x-auto leading-relaxed rust-scroll flex-1">
                    {activeCodeEra.code}
                  </pre>
                </div>

                <SpotlightCard className="lg:col-span-5 rounded-3xl liquid-glass p-5 sm:p-6 border border-zinc-200/80 dark:border-white/10 justify-between gap-4">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                      {isBeginner ? <LampCharge size={15} variant="Bold" /> : <Cpu size={15} variant="Bold" />}
                      <span>
                        {isBeginner ? 'O que mudou (visão simples)' : 'Análise histórica de compilador'}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                      {activeCodeEra.eraLabel}
                    </h3>
                    <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-200 leading-relaxed">
                      <InlineCodeText
                        text={isBeginner ? activeCodeEra.beginnerNote : activeCodeEra.advancedNote}
                      />
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    <strong className="text-zinc-950 dark:text-white">Dica de evolução:</strong>{' '}
                    Alternando entre os botões acima, você enxerga como Rust eliminou complexidade visual sem nunca abrir mão de segurança na compilação.
                  </div>
                </SpotlightCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ORIGINS & RUSTACEAN CULTURE */}
        <section className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
          <div className="rust-container space-y-6">
            <MotionReveal>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C]/12 border border-[#EA580C]/25 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                  <MagicStar size={14} variant="Bold" />
                  <span>Curiosidades &amp; Cultura da Comunidade</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-4xl text-zinc-950 dark:text-white">
                  O nome, o mascote Ferris e o segredo das Edições
                </h2>
              </div>
            </MotionReveal>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-5 xl:gap-6">
              {RUST_ORIGINS_TRIVIA.map((item) => (
                <StaggerItem key={item.id}>
                  <SpotlightCard className="h-full rounded-3xl liquid-glass p-5 sm:p-6 border border-zinc-200/80 dark:border-white/10 space-y-3">
                    <span className="text-[11px] font-mono font-semibold text-[#C2410C] dark:text-[#FB923C] uppercase tracking-wider">
                      {item.eyebrow}
                    </span>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      <InlineCodeText
                        text={isBeginner ? item.beginnerText : item.advancedText}
                      />
                    </p>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* FINAL EDGE-TO-EDGE CTA */}
        <section className="pt-4">
          <div className="rust-container">
            <MotionReveal direction="scale">
              <SpotlightCard
                hoverLift={false}
                className="rounded-3xl liquid-glass border border-[#EA580C]/35 p-6 sm:p-10"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-3xl">
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                      Agora que você conhece a história, experimente Rust na prática!
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300">
                      Volte para a Apresentação Narrada com Gemini Live ou entre no Portal Completo RustLab para comparar códigos, correr benchmarks e compilar Rust ao vivo.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={onOpenPresentation}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl liquid-surface text-zinc-900 dark:text-zinc-100 hover:border-[#EA580C]/50 text-sm font-semibold"
                    >
                      <PresentionChart size={18} className="text-[#EA580C]" />
                      <span>Apresentação (10 Slides)</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={onOpenPortal}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold shadow-lg shadow-[#EA580C]/25"
                    >
                      <span>Abrir Portal RustLab Completo</span>
                      <ArrowRight2 size={17} />
                    </motion.button>
                  </div>
                </div>
              </SpotlightCard>
            </MotionReveal>
          </div>
        </section>
      </main>
    </div>
  );
}
