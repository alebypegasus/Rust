import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RUST_SPRING,
  StaggerContainer,
  StaggerItem,
  SpotlightCard,
  ScrollParallax,
} from './MotionReveal';
import {
  Sun1,
  Moon,
  Lock1,
  Unlock,
  HambergerMenu,
  CloseSquare,
  Play,
  ArrowRight2,
  ShieldTick,
  Cpu,
  Flash,
  CommandSquare,
  TickCircle,
  PresentionChart,
  Book1,
  LampCharge,
} from 'iconsax-react';
import { useClassroom } from '../context/ClassroomContext';
import { InlineCodeText } from './InlineCodeText';

const ALL_SECTIONS = [
  { id: 'inicio', label: 'Início' },
  { id: 'apps-reais', label: 'Apps Reais' },
  { id: 'comparar-codigo', label: 'Diff de Código' },
  { id: 'velocidade', label: 'Velocidade & RAM' },
  { id: 'sobre', label: 'Universo' },
  { id: 'trilha', label: 'Trilha (26 Mód.)' },
  { id: 'jogos', label: 'Jogos' },
  { id: 'memoria', label: 'Memória' },
  { id: 'playground', label: 'Playground' },
  { id: 'benchmarks', label: 'Benchmarks' },
  { id: 'ecossistema', label: 'Ecossistema' },
  { id: 'referencias', label: 'Referências' },
];

const PRIMARY_NAV = [
  { id: 'apps-reais', label: 'Apps Reais' },
  { id: 'comparar-codigo', label: 'Código' },
  { id: 'velocidade', label: 'Velocidade' },
  { id: 'jogos', label: 'Jogos' },
  { id: 'memoria', label: 'Memória' },
  { id: 'playground', label: 'Playground' },
];

const HERO_COMPILATION_STAGES = [
  {
    stage: '1. Parsing & AST',
    command: 'rustc --edition 2021 main.rs',
    note: 'Análise léxica e sintática da estrutura do programa sem ambiguidade.',
    highlightLines: [1, 2],
  },
  {
    stage: '2. MIR & Borrow Checker',
    command: 'Verificando ownership e lifetimes...',
    note: 'Prova estática de que `turma` possui dono único e empréstimo seguro.',
    highlightLines: [3, 4],
  },
  {
    stage: '3. Otimização LLVM',
    command: 'Otimizando abstrações zero-cost...',
    note: 'Remoção de checagens redundantes e geração de instruções nativas.',
    highlightLines: [5, 6],
  },
  {
    stage: '4. Binário Executado',
    command: './main -> Saída determinística',
    note: 'Executável nativo sem garbage collector e sem runtime pesado.',
    highlightLines: [7],
  },
];

const HERO_CODE_LINES = [
  'fn formatar_saudacao(alvo: &str) -> String {',
  '    format!("Rust: engenharia segura para {}", alvo)',
  '}',
  'fn main() {',
  '    let turma = String::from("Sistemas Modernos");',
  '    let texto = formatar_saudacao(&turma);',
  '    println!("{} | len={}", texto, turma.len());',
  '}',
];

interface NavbarAndHeroProps {
  onOpenPresentation?: () => void;
  onOpenHistory?: () => void;
}

export function NavbarAndHero({ onOpenPresentation, onOpenHistory }: NavbarAndHeroProps) {
  const {
    theme,
    toggleTheme,
    audienceLevel,
    setAudienceLevel,
    openGlossaryWithTerm,
    isProfessor,
    setProfessorOpen,
  } = useClassroom();
  const isBeginner = audienceLevel === 'beginner';
  const [activeSection, setActiveSection] = useState('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Scroll spy
  useEffect(() => {
    const onScroll = () => {
      if (
        window.scrollY > 240 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80
      ) {
        setActiveSection('ecossistema');
        return;
      }
      const scrollPos = window.scrollY + 140;
      let current = 'inicio';
      for (const sec of ALL_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= scrollPos) {
            current = sec.id;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Subtle compiler stage cycle (respecting prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % HERO_COMPILATION_STAGES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  // Subtle ambient particles on hero canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let rafId = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 24 }, (_, idx) => ({
      x: ((idx * 137) % 100) / 100,
      y: ((idx * 251) % 100) / 100,
      vx: ((idx % 3) - 1) * 0.00018 + 0.00008,
      vy: (((idx + 1) % 3) - 1) * 0.00014 - 0.00005,
      r: (idx % 3) + 1.2,
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? 'rgba(234, 88, 12, 0.24)' : 'rgba(194, 65, 12, 0.16)';
      for (const p of particles) {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const currentStage = HERO_COMPILATION_STAGES[stageIdx];

  return (
    <>
      {/* Fixed 3-zone Liquid Glass Navigation Header — Edge-to-Edge */}
      <header className="fixed top-0 left-0 right-0 w-full max-w-full z-40 pt-3 pointer-events-none">
        <div className="rust-container">
          <div className="min-w-0 liquid-glass rounded-2xl px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-8 pointer-events-auto transition-colors duration-200">
          {/* Zone 1: Clean single-line Brand Wordmark */}
          <a
            href="#inicio"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#EA580C] rounded-md"
          >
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
            <span>RustLab</span>
          </a>

          {/* Zone 2: Concise single-line Anchor Navigation with gliding layoutId */}
          <nav aria-label="Navegação principal" className="hidden xl:flex items-center gap-1.5 text-sm font-medium">
            {PRIMARY_NAV.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-xl transition-colors ${
                    active
                      ? 'text-[#C2410C] dark:text-[#FB923C] font-semibold'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="portal-nav-active-pill"
                      transition={RUST_SPRING}
                      className="absolute inset-0 rounded-xl bg-[#EA580C]/12 border border-[#EA580C]/30"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Depth Level + Glossary + Theme Toggle + Professor Access + Mobile Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="hidden md:inline-flex p-0.5 rounded-xl bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800"
              role="group"
              aria-label="Profundidade das explicações"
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

            {onOpenHistory && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={onOpenHistory}
                title="Abrir página completa da História do Rust (2006–Hoje)"
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 whitespace-nowrap shrink-0"
              >
                <Book1 size={15} className="text-[#EA580C]" />
                <span>História</span>
              </motion.button>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openGlossaryWithTerm('')}
              title="Abrir Glossário Interativo A–Z"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 whitespace-nowrap shrink-0"
            >
              <Book1 size={15} className="text-[#EA580C]" />
              <span>Glossário</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ rotate: 12, scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/6 dark:hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#EA580C]"
            >
              {theme === 'dark' ? <Sun1 size={18} variant="Linear" /> : <Moon size={18} variant="Linear" />}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setProfessorOpen(true)}
              className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                isProfessor
                  ? 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
                  : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90'
              }`}
            >
              {isProfessor ? <Unlock size={15} variant="Bold" /> : <Lock1 size={15} variant="Linear" />}
              <span>{isProfessor ? 'Modo Professor Ativo' : 'Modo Professor'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
              aria-expanded={mobileMenuOpen}
              className="xl:hidden w-10 h-10 rounded-xl flex items-center justify-center text-zinc-800 dark:text-zinc-100 hover:bg-zinc-900/6 dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <CloseSquare size={20} /> : <HambergerMenu size={20} />}
            </motion.button>
          </div>
          </div>

          {/* Animated Mobile Drawer Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={RUST_SPRING}
                className="xl:hidden mt-2 liquid-glass rounded-2xl p-3 pointer-events-auto shadow-xl"
              >
                {/* Mobile Audience Level + Glossary */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="inline-flex p-0.5 rounded-xl bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setAudienceLevel('beginner')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        isBeginner ? 'bg-[#EA580C] text-white' : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      Simples (Leigos)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudienceLevel('advanced')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        !isBeginner ? 'bg-[#EA580C] text-white' : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      Avançado (Devs)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openGlossaryWithTerm('');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-100"
                  >
                    <Book1 size={15} className="text-[#EA580C]" />
                    <span>Glossário A–Z</span>
                  </button>
                </div>
                <nav aria-label="Menu móvel" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {ALL_SECTIONS.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-3 py-2.5 rounded-xl text-sm font-medium min-h-[44px] flex items-center ${
                        activeSection === sec.id
                          ? 'bg-[#EA580C]/15 text-[#C2410C] dark:text-[#FB923C]'
                          : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/5 dark:hover:bg-white/8'
                      }`}
                    >
                      {sec.label}
                    </a>
                  ))}
                </nav>
                <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                  {onOpenHistory && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenHistory();
                      }}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl liquid-surface text-zinc-900 dark:text-zinc-100 text-sm font-semibold"
                    >
                      <Book1 size={16} className="text-[#EA580C]" />
                      <span>História do Rust (2006–Hoje)</span>
                    </button>
                  )}

                  {onOpenPresentation && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenPresentation();
                      }}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl liquid-surface text-zinc-900 dark:text-zinc-100 text-sm font-semibold"
                    >
                      <PresentionChart size={16} className="text-[#EA580C]" />
                      <span>Rever Apresentação Narrada</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setProfessorOpen(true);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] text-white text-sm font-semibold"
                  >
                    {isProfessor ? <Unlock size={16} /> : <Lock1 size={16} />}
                    <span>{isProfessor ? 'Painel do Professor' : 'Acessar Modo Professor'}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Hero Section */}
      <section id="inicio" className="relative pt-28 pb-16 lg:pt-32 lg:pb-20 overflow-hidden">
        {/* Ambient radial lighting & particle canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full bg-[#EA580C]/12 dark:bg-[#EA580C]/16 blur-[120px]"
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
        />

        <div className="relative rust-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            {/* Left Dominant Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 min-w-0 flex flex-col justify-center"
            >
              <p className="text-xs sm:text-sm font-medium text-[#C2410C] dark:text-[#FB923C] tracking-wide mb-4">
                Sistema Completo RustLab · Apps Reais · Diff de Código · Velocidade · Jogos · Compilador
              </p>

              <h1 className="font-display font-bold text-3xl sm:text-5xl xl:text-[3.5rem] 2xl:text-[4rem] leading-[1.05] tracking-tight text-zinc-950 dark:text-white text-balance">
                RUST. PERFORMANCE. SEGURANÇA. CONTROLE.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
                {isBeginner
                  ? 'Explicado do zero para quem nunca programou e com profundidade para engenheiros: veja apps famosos que usam Rust, compare códigos lado a lado, assista à corrida de velocidade, jogue e teste o compilador real.'
                  : 'Arquitetura completa para análise técnica: casos reais de produção (Discord, Cloudflare, Android, AWS), diffs comparativos (Python/JS/C++/Java/Go), perfil de RAM e p99, Memory Visualizer e execução real no rustc.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  href="#apps-reais"
                  className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 shadow-lg shadow-[#EA580C]/20"
                >
                  <span>Explorar Apps &amp; Velocidade</span>
                  <ArrowRight2 size={18} variant="Linear" />
                </motion.a>

                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  href="#playground"
                  className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl liquid-glass text-zinc-900 dark:text-zinc-100 hover:border-[#EA580C]/50 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <Play size={18} variant="Bold" className="text-[#EA580C]" />
                  <span>Abrir Playground</span>
                </motion.a>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => openGlossaryWithTerm('')}
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <Book1 size={18} className="text-[#EA580C]" />
                  <span>Glossário A–Z</span>
                </motion.button>

                {onOpenHistory && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={onOpenHistory}
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <Book1 size={18} className="text-[#EA580C]" />
                    <span>História do Rust</span>
                  </motion.button>
                )}

                {onOpenPresentation && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onOpenPresentation}
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl liquid-surface text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <PresentionChart size={18} className="text-[#EA580C]" />
                    <span>Rever Slides (10)</span>
                  </motion.button>
                )}
              </div>

              {/* Qualitative Engineering Pillars with Staggered Spring Reveal + GPU Spotlight */}
              <StaggerContainer className="mt-10 pt-8 border-t border-zinc-200/80 dark:border-zinc-800/90 grid grid-cols-1 sm:grid-cols-3 gap-4 xl:gap-5">
                <StaggerItem>
                  <SpotlightCard className="h-full p-3.5 rounded-2xl liquid-surface border border-zinc-200/70 dark:border-white/[0.08]">
                    <div className="flex items-start gap-3">
                      <Flash size={20} className="text-[#EA580C] shrink-0 mt-0.5" variant="Bulk" />
                      <div>
                        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Performance Nativa</h2>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                          Abstrações de custo zero compiladas diretamente para código de máquina via LLVM.
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
                <StaggerItem>
                  <SpotlightCard className="h-full p-3.5 rounded-2xl liquid-surface border border-zinc-200/70 dark:border-white/[0.08]">
                    <div className="flex items-start gap-3">
                      <ShieldTick size={20} className="text-[#EA580C] shrink-0 mt-0.5" variant="Bulk" />
                      <div>
                        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Segurança Estática</h2>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                          Ownership e Borrow Checker eliminam data races e ponteiros inválidos antes da execução.
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
                <StaggerItem>
                  <SpotlightCard className="h-full p-3.5 rounded-2xl liquid-surface border border-zinc-200/70 dark:border-white/[0.08]">
                    <div className="flex items-start gap-3">
                      <Cpu size={20} className="text-[#EA580C] shrink-0 mt-0.5" variant="Bulk" />
                      <div>
                        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Controle Total</h2>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                          Sem Garbage Collector, com gerenciamento determinístico na Stack e na Heap.
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              </StaggerContainer>
            </motion.div>

            {/* Right Interactive Compiler & Visual Showcase Column */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 min-w-0 flex flex-col gap-4 justify-between"
            >
              <ScrollParallax offset={14}>
                <div className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-[16/9] bg-zinc-900 shadow-xl">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_rust_engineering_1794855604628.jpg"
                    alt="Engrenagens de precisão em titânio grafite e alumínio cobre representando engenharia de sistemas em Rust"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-400 text-sm">
                    Arquitetura de Engenharia Rust
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-4">
                  <div className="flex items-center justify-between w-full gap-2 text-xs text-zinc-200">
                    <span className="font-medium truncate">Compilação Ahead-of-Time · Cargo + rustc</span>
                    <a
                      href="#memoria"
                      className="text-[#FB923C] hover:underline font-semibold whitespace-nowrap shrink-0"
                    >
                      Inspecionar Memória
                    </a>
                  </div>
                </div>
              </div>
              </ScrollParallax>

              {/* Animated Demonstrative Compiler Terminal */}
              <div className="liquid-glass rounded-2xl overflow-hidden min-w-0">
                <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 min-w-0">
                    <CommandSquare size={15} className="text-[#EA580C] shrink-0" />
                    <span className="truncate">Fluxo demonstrativo de compilação</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {HERO_COMPILATION_STAGES.map((st, idx) => (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => setStageIdx(idx)}
                        aria-label={`Etapa ${idx + 1}: ${st.stage}`}
                        className={`relative px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                          idx === stageIdx
                            ? 'text-white font-semibold'
                            : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {idx === stageIdx && (
                          <motion.span
                            layoutId="hero-compiler-stage-pill"
                            transition={RUST_SPRING}
                            className="absolute inset-0 rounded bg-[#EA580C]"
                          />
                        )}
                        <span className="relative z-10">{idx + 1}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-[#111318] text-zinc-200 font-mono text-xs leading-relaxed">
                  <div className="overflow-x-auto rust-scroll">
                    {HERO_CODE_LINES.map((line, i) => {
                      const lineNum = i + 1;
                      const highlighted = currentStage.highlightLines.includes(lineNum);
                      return (
                        <div
                          key={lineNum}
                          className={`flex gap-3 px-2 py-0.5 rounded transition-colors min-w-max ${
                            highlighted ? 'bg-[#EA580C]/20 text-white' : 'text-zinc-400'
                          }`}
                        >
                          <span className="text-zinc-600 select-none w-4 text-right shrink-0">{lineNum}</span>
                          <span className="whitespace-pre">{line}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 pt-3 border-t border-white/10 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[#FB923C] font-semibold">
                      <TickCircle size={14} variant="Bold" className="shrink-0" />
                      <span>{currentStage.stage}</span>
                      <span className="text-zinc-500">·</span>
                      <span className="text-zinc-300 font-normal">{currentStage.command}</span>
                    </div>
                    <p className="text-zinc-400 font-sans text-xs">
                      <InlineCodeText
                        text={currentStage.note}
                        codeClassName="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[0.9em] text-zinc-200"
                      />
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
