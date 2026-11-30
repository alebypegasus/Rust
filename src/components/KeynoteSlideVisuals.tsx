import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flash,
  ShieldTick,
  Cpu,
  Ram2,
  TickCircle,
  CloseCircle,
  Lock1,
  Play,
  ArrowRight2,
  Game,
  Code1,
  Book1,
} from 'iconsax-react';
import type { KeynoteVisualType } from '../data/keynoteSlides';
import type { AudienceLevel } from '../context/ClassroomContext';
import { REAL_WORLD_APP_CASES } from '../data/realWorldAppsData';
import { LANGUAGE_PERF_PROFILES } from '../data/speedComparisonData';

interface KeynoteSlideVisualsProps {
  type: KeynoteVisualType;
  onEnterRustLab?: () => void;
  activeVisualCue?: string | null;
  audienceLevel?: AudienceLevel;
}

const SPRING = { type: 'spring' as const, stiffness: 340, damping: 28 };

function OpeningDilemmaVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const [selected, setSelected] = useState<'cpp' | 'gc' | 'rust'>('rust');
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    if (activeVisualCue === 'cpp' || activeVisualCue === 'gc' || activeVisualCue === 'rust') {
      setSelected(activeVisualCue);
    }
  }, [activeVisualCue]);

  const items = [
    {
      id: 'cpp' as const,
      shortName: 'C / C++',
      name: 'C / C++',
      speed: 98,
      safety: 32,
      gc: 'Sem GC',
      summary: 'Velocidade máxima, porém vulnerável a Use-After-Free e Buffer Overflow.',
    },
    {
      id: 'gc' as const,
      shortName: 'Java / Go',
      name: 'Java / Go / Python',
      speed: 62,
      safety: 86,
      gc: 'Com GC',
      summary: 'Segurança em tempo de execução, porém com pausas do Garbage Collector e mais RAM.',
    },
    {
      id: 'rust' as const,
      shortName: 'Rust',
      name: 'Rust (LLVM + Borrow Checker)',
      speed: 98,
      safety: 99,
      gc: 'Sem GC · Seguro',
      summary: 'Binário nativo com velocidade de C/C++ e segurança provada antes de rodar.',
    },
  ];

  const active = items.find((i) => i.id === selected) ?? items[2];
  const isSynced = activeVisualCue === selected;

  return (
    <div className="space-y-2.5">
      <div className="relative rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-white/10 aspect-[16/4.2] bg-zinc-900">
        {!imgErr ? (
          <motion.img
            initial={{ scale: 1.05, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            src="/src/assets/images/hero_rust_engineering_1794855604628.jpg"
            alt="Engrenagens de precisão representando a engenharia de sistemas em Rust"
            referrerPolicy="no-referrer"
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-zinc-950 flex items-center justify-center text-zinc-400 text-xs font-mono">
            Rust Systems Architecture
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-3">
          <div className="w-full flex items-center justify-between gap-2 text-xs text-zinc-100">
            <span className="font-semibold truncate">Quebrando o dilema clássico da computação</span>
            <span className="font-mono text-[#FB923C] shrink-0">LLVM · Zero GC</span>
          </div>
        </div>
      </div>

      {/* Interactive selector */}
      <div className="grid grid-cols-3 gap-2">
        {items.map((item) => {
          const isSelected = selected === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelected(item.id)}
              className={`relative px-2.5 py-2 rounded-xl border text-left transition-colors overflow-hidden ${
                isSelected
                  ? 'border-[#EA580C] bg-[#EA580C]/14 text-zinc-950 dark:text-white'
                  : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40'
              }`}
            >
              <div className="text-xs font-bold leading-snug">{item.shortName}</div>
              <div className="text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {item.gc}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Animated Bars */}
      <motion.div
        key={active.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING}
        className={`p-3.5 rounded-2xl liquid-surface space-y-2.5 transition-all ${
          isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <span className="truncate">{active.name}</span>
          <span className="font-mono text-[11px] text-[#C2410C] dark:text-[#FB923C] shrink-0">
            {active.gc}
          </span>
        </div>

        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <Flash size={12} variant="Bold" className="text-[#EA580C]" />
                Performance Nativa
              </span>
              <span className="tabular-nums text-zinc-900 dark:text-zinc-100 font-semibold">
                {active.speed}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: active.speed / 100 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[#C2410C] to-[#FB923C]"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <ShieldTick size={12} variant="Bold" className="text-emerald-500" />
                Segurança de Memória
              </span>
              <span className="tabular-nums text-zinc-900 dark:text-zinc-100 font-semibold">
                {active.safety}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: active.safety / 100 }}
                transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">{active.summary}</p>
      </motion.div>
    </div>
  );
}

function HistoryAdoptionVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const milestones = [
    {
      year: '2006',
      title: 'Origem Pessoal',
      desc: 'Graydon Hoare inicia Rust para evitar crashes de memória em sistemas críticos.',
    },
    {
      year: '2010',
      title: 'Patrocínio Mozilla',
      desc: 'Mozilla adota Rust para construir o motor de renderização paralelo Servo.',
    },
    {
      year: '2015',
      title: 'Rust 1.0 Estável',
      desc: 'Lançamento oficial com garantia de estabilidade e o gerenciador Cargo.',
    },
    {
      year: '2022',
      title: 'Kernel Linux',
      desc: 'Rust entra oficialmente no Kernel do Linux como segunda linguagem suportada.',
    },
    {
      year: 'Hoje',
      title: 'Padrão Global',
      desc: 'Presente no Windows, Android, AWS, Cloudflare, Discord e infraestrutura de IA.',
    },
  ];
  const [activeIdx, setActiveIdx] = useState(4);

  useEffect(() => {
    if (activeVisualCue?.startsWith('timeline:')) {
      const parsed = Number(activeVisualCue.split(':')[1]);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < milestones.length) {
        setActiveIdx(parsed);
      }
    }
  }, [activeVisualCue, milestones.length]);

  const current = milestones[activeIdx];
  const companies = ['Linux Kernel', 'Google Android', 'Microsoft Windows', 'AWS Firecracker', 'Discord', 'Cloudflare'];
  const isSynced = activeVisualCue === `timeline:${activeIdx}`;

  return (
    <div className="space-y-3">
      <div
        className={`p-4 rounded-2xl liquid-surface space-y-3 transition-all ${
          isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
        }`}
      >
        <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Linha do Tempo Interativa — clique em um marco
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {milestones.map((m, idx) => {
            const active = idx === activeIdx;
            return (
              <motion.button
                key={m.year}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveIdx(idx)}
                className={`py-2 px-1.5 rounded-xl font-mono text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#EA580C] text-white shadow-sm shadow-[#EA580C]/25'
                    : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
                }`}
              >
                {m.year}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.year}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={SPRING}
            className="p-3.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-white/10"
          >
            <div className="text-[11px] font-mono text-[#C2410C] dark:text-[#FB923C] font-semibold">
              Marco {current.year}
            </div>
            <div className="font-display text-base sm:text-lg font-bold text-zinc-950 dark:text-white mt-0.5">
              {current.title}
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
              {current.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-3.5 rounded-2xl liquid-surface space-y-2.5">
        <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Onde Rust roda em produção hoje
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {companies.map((c, idx) => (
            <motion.div
              key={c}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, ...SPRING }}
              className="px-2.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/10 text-xs font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5"
            >
              <TickCircle size={13} variant="Bold" className="text-[#EA580C] shrink-0" />
              <span className="truncate">{c}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StackHeapVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (activeVisualCue === 'stack') {
      setExpanded(false);
    } else if (activeVisualCue === 'heap-expanded') {
      setExpanded(true);
    }
  }, [activeVisualCue]);

  const text = expanded ? 'Rust na Prática' : 'Rust';
  const len = text.length;
  const cap = expanded ? 16 : 4;
  const focusStack = activeVisualCue === 'stack';
  const focusHeap = activeVisualCue === 'heap-expanded';

  return (
    <div className="p-4 rounded-2xl liquid-surface space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Ram2 size={15} className="text-[#EA580C]" />
          <span>Simulador ao Vivo: Stack vs Heap</span>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => setExpanded((e) => !e)}
          className="px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap"
        >
          {expanded ? 'Resetar String' : 'Executar push_str()'}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Stack */}
        <div
          className={`p-3 rounded-xl bg-zinc-100/90 dark:bg-[#111318] border space-y-2 transition-all duration-300 ${
            focusStack
              ? 'border-[#EA580C] ring-1 ring-[#EA580C]/45'
              : 'border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>STACK (LIFO · Rápida)</span>
            <span className={focusStack ? 'text-[#FB923C] font-semibold' : ''}>
              {focusStack ? 'Em foco' : 'Fixo'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-mono text-xs">
            <div className="text-[#C2410C] dark:text-[#FB923C] font-semibold">nota: i32</div>
            <div className="text-zinc-700 dark:text-zinc-300 mt-0.5">valor = 10 (4 bytes)</div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#EA580C]/10 border border-[#EA580C]/40 font-mono text-xs">
            <div className="text-[#C2410C] dark:text-[#FB923C] font-semibold">curso: String</div>
            <div className="text-zinc-800 dark:text-zinc-200 mt-0.5 space-y-0.5 tabular-nums">
              <div>ptr → {expanded ? '0x7B40' : '0x4F20'}</div>
              <div>len = {len} · cap = {cap}</div>
            </div>
          </div>
        </div>

        {/* Heap */}
        <div
          className={`p-3 rounded-xl bg-zinc-100/90 dark:bg-[#111318] border space-y-2 transition-all duration-300 ${
            focusHeap
              ? 'border-emerald-500 ring-1 ring-emerald-500/45'
              : 'border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>HEAP (Dinâmica)</span>
            <span className={focusHeap ? 'text-emerald-400 font-semibold' : ''}>
              {focusHeap ? 'Em foco' : expanded ? 'Realocado' : 'Inicial'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-300 font-semibold">
              <span>{expanded ? '0x7B40' : '0x4F20'}</span>
              <span>[u8; {cap}]</span>
            </div>
            <motion.div
              key={text}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING}
              className="p-2 rounded bg-zinc-950 text-emerald-300 text-center font-bold tracking-wide"
            >
              &ldquo;{text}&rdquo;
            </motion.div>
            <p className="text-[11px] font-sans text-zinc-600 dark:text-zinc-400">
              {expanded
                ? 'A String cresceu na Heap e o ponteiro na Stack foi atualizado.'
                : 'Apenas o ponteiro fica na Stack; os caracteres vivem na Heap.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function OwnershipMoveVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const [step, setStep] = useState<0 | 1 | 2>(1);

  useEffect(() => {
    if (activeVisualCue === 'step:0') setStep(0);
    else if (activeVisualCue === 'step:1') setStep(1);
    else if (activeVisualCue === 'step:2') setStep(2);
  }, [activeVisualCue]);

  const isSynced = activeVisualCue === `step:${step}`;

  return (
    <div
      className={`p-4 rounded-2xl liquid-surface space-y-3.5 transition-all ${
        isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Animação de Ownership: Move &amp; Drop
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['1. Alocar a', '2. Move → b', '3. Drop(b)'] as const).map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx as 0 | 1 | 2)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                step === idx
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Variable a */}
        <motion.div
          animate={{ opacity: step === 0 ? 1 : 0.55 }}
          transition={SPRING}
          className={`p-3 rounded-xl border font-mono text-xs space-y-2 ${
            step === 0
              ? 'border-[#EA580C] bg-[#EA580C]/10'
              : 'border-zinc-300 dark:border-zinc-800 bg-zinc-100/60 dark:bg-zinc-900/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-950 dark:text-white">var a</span>
            <span className={step === 0 ? 'text-[#EA580C]' : 'text-red-500'}>
              {step === 0 ? 'Dono' : 'Movida'}
            </span>
          </div>
          {step === 0 ? (
            <motion.div
              layoutId="ownership-token"
              transition={SPRING}
              className="px-2.5 py-1.5 rounded-lg bg-[#EA580C] text-white text-[11px] font-sans font-semibold text-center"
            >
              Posse Única → 0x90A0
            </motion.div>
          ) : (
            <div className="px-2.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 text-[11px] font-sans text-center">
              Uso bloqueado (E0382)
            </div>
          )}
        </motion.div>

        {/* Variable b */}
        <motion.div
          animate={{ opacity: step === 1 ? 1 : 0.5 }}
          transition={SPRING}
          className={`p-3 rounded-xl border font-mono text-xs space-y-2 ${
            step === 1
              ? 'border-emerald-500 bg-emerald-500/10'
              : 'border-zinc-300 dark:border-zinc-800 bg-zinc-100/60 dark:bg-zinc-900/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-950 dark:text-white">var b</span>
            <span className={step === 1 ? 'text-emerald-500' : 'text-zinc-500'}>
              {step === 0 ? 'Não criada' : step === 1 ? 'Novo Dono' : 'Liberada'}
            </span>
          </div>
          {step === 1 ? (
            <motion.div
              layoutId="ownership-token"
              transition={SPRING}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-sans font-semibold text-center"
            >
              Posse Única → 0x90A0
            </motion.div>
          ) : (
            <div className="px-2.5 py-1.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500 text-[11px] font-sans text-center">
              {step === 0 ? 'Aguardando Move...' : 'drop(b) executado'}
            </div>
          )}
        </motion.div>
      </div>

      {/* Heap block */}
      <motion.div
        animate={{ opacity: step === 2 ? 0.55 : 1 }}
        transition={SPRING}
        className="p-3 rounded-xl bg-[#111318] border border-zinc-800 font-mono text-xs flex flex-wrap items-center justify-between gap-2"
      >
        <div>
          <div className="text-zinc-400 text-[11px]">HEAP · 0x90A0</div>
          <div className="text-zinc-100 font-bold mt-0.5">
            {step === 2 ? '[Memória devolvida ao SO — zero vazamento]' : '"Seminário Rust"'}
          </div>
        </div>
        <span className={`text-[11px] font-sans font-semibold ${step === 2 ? 'text-amber-300' : 'text-emerald-400'}`}>
          {step === 0 ? 'Dono: a' : step === 1 ? 'Dono: b' : 'Liberada 1x'}
        </span>
      </motion.div>
    </div>
  );
}

function BorrowingRulesVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const [mode, setMode] = useState<'readers' | 'writer' | 'conflict'>('readers');

  useEffect(() => {
    if (activeVisualCue === 'readers' || activeVisualCue === 'writer' || activeVisualCue === 'conflict') {
      setMode(activeVisualCue);
    }
  }, [activeVisualCue]);

  const isSynced = activeVisualCue === mode;

  return (
    <div
      className={`p-4 rounded-2xl liquid-surface space-y-3.5 transition-all ${
        isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Simulador do Borrow Checker
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['readers', 'Leitores (&T)'],
              ['writer', 'Escritor (&mut T)'],
              ['conflict', 'Conflito'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                mode === id
                  ? id === 'conflict'
                    ? 'bg-red-600 text-white'
                    : 'bg-[#EA580C] text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={mode}
        animate={mode === 'conflict' ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.38 }}
        className={`p-3.5 rounded-xl border text-center space-y-2 ${
          mode === 'conflict'
            ? 'border-red-500/60 bg-red-500/10'
            : mode === 'writer'
            ? 'border-[#EA580C]/60 bg-[#EA580C]/10'
            : 'border-emerald-500/50 bg-emerald-500/10'
        }`}
      >
        <div className="font-mono text-xs font-bold text-zinc-950 dark:text-white break-words">
          let mut tema = String::from(&quot;Borrow Checker&quot;);
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-0.5">
          {mode === 'readers' &&
            ['&tema (r1)', '&tema (r2)', '&tema (r3)'].map((r, i) => (
              <motion.span
                key={r}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, ...SPRING }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-mono text-[11px]"
              >
                {r} · OK
              </motion.span>
            ))}

          {mode === 'writer' && (
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING}
              className="px-3 py-1 rounded-lg bg-[#EA580C] text-white font-mono text-[11px] inline-flex items-center gap-1.5"
            >
              <Lock1 size={13} variant="Bold" />
              <span>&amp;mut tema (Exclusivo) · OK</span>
            </motion.span>
          )}

          {mode === 'conflict' && (
            <>
              <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 font-mono text-[11px]">
                &amp;tema (ativo)
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-mono text-[11px] inline-flex items-center gap-1">
                <CloseCircle size={13} variant="Bold" />
                &amp;mut tema · E0502
              </span>
            </>
          )}
        </div>
      </motion.div>

      <div className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
        {mode === 'conflict' ? (
          <CloseCircle size={15} variant="Bold" className="text-red-500 shrink-0 mt-0.5" />
        ) : (
          <TickCircle size={15} variant="Bold" className="text-emerald-500 shrink-0 mt-0.5" />
        )}
        <span>
          {mode === 'readers' &&
            'Múltiplos leitores simultâneos são 100% permitidos porque ninguém está alterando os dados.'}
          {mode === 'writer' &&
            'Apenas uma referência mutável (&mut T) pode existir por vez — garantindo escrita sem conflito.'}
          {mode === 'conflict' &&
            'Rejeitado na compilação (E0502)! Não é possível alterar enquanto outro trecho ainda está lendo.'}
        </span>
      </div>
    </div>
  );
}

function OptionResultVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const [scenario, setScenario] = useState<'some' | 'none' | 'err'>('some');

  useEffect(() => {
    if (activeVisualCue === 'some' || activeVisualCue === 'none' || activeVisualCue === 'err') {
      setScenario(activeVisualCue);
    }
  }, [activeVisualCue]);

  const scenarios = {
    some: {
      input: 'Some(10)',
      branch: 'Some(n) => println!("Nota máxima: {}!", n)',
      output: 'Saída segura: "Nota máxima: 10!"',
    },
    none: {
      input: 'None',
      branch: 'None => println!("Aluno ainda sem avaliação.")',
      output: 'Saída segura: zero NullPointerException!',
    },
    err: {
      input: 'Err("timeout")',
      branch: 'Err(e) => recuperar_com_plano_b(e)',
      output: 'Erro tratado explicitamente pelo tipo Result<T, E>.',
    },
  };

  const current = scenarios[scenario];
  const isSynced = activeVisualCue === scenario;

  return (
    <div
      className={`p-4 rounded-2xl liquid-surface space-y-3.5 transition-all ${
        isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Roteador Exaustivo de Pattern Matching
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(['some', 'none', 'err'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScenario(s)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition-colors ${
                scenario === s
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
              }`}
            >
              {scenarios[s].input}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={scenario}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={SPRING}
          className="space-y-2"
        >
          <div className="p-2.5 rounded-xl bg-[#111318] border border-zinc-800 font-mono text-xs text-zinc-200 flex items-center justify-between gap-2">
            <span className="text-zinc-500 text-[11px]">Valor recebido:</span>
            <span className="text-[#FB923C] font-bold">{current.input}</span>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 font-mono text-xs text-emerald-900 dark:text-emerald-200 overflow-x-auto">
            {current.branch}
          </div>

          <div className="text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
            <ShieldTick size={15} variant="Bold" className="text-emerald-500 shrink-0" />
            <span>{current.output}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ConcurrencyLlvmVisual({ activeVisualCue }: { activeVisualCue?: string | null }) {
  const [running, setRunning] = useState(false);
  const [completedThreads, setCompletedThreads] = useState(4);

  useEffect(() => {
    if (activeVisualCue === 'run-threads') {
      setRunning(true);
    }
  }, [activeVisualCue]);

  useEffect(() => {
    if (!running) return;
    setCompletedThreads(0);
    const timers = [1, 2, 3, 4].map((n) =>
      window.setTimeout(() => {
        setCompletedThreads(n);
        if (n === 4) setRunning(false);
      }, n * 380)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [running]);

  const isSynced = activeVisualCue === 'run-threads';

  return (
    <div
      className={`p-4 rounded-2xl liquid-surface space-y-3.5 transition-all ${
        isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Cpu size={15} className="text-[#EA580C]" />
          <span>4 Threads + Arc&lt;Mutex&lt;i32&gt;&gt;</span>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => setRunning(true)}
          disabled={running}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold disabled:opacity-60"
        >
          <Play size={12} variant="Bold" />
          <span>{running ? 'Executando...' : 'Disparar 4 Threads'}</span>
        </motion.button>
      </div>

      <div className="space-y-2">
        {[1, 2, 3, 4].map((t) => {
          const done = completedThreads >= t;
          return (
            <div key={t} className="flex items-center gap-3 text-xs font-mono">
              <span className="w-16 text-zinc-500 dark:text-zinc-400 shrink-0">Thread {t}</span>
              <div className="flex-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: done ? 1 : 0.18 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: '0% 50%' }}
                  className={`h-full w-full rounded-full ${
                    done ? 'bg-emerald-500' : 'bg-[#EA580C]'
                  }`}
                />
              </div>
              <span className="w-11 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                {done ? '+25 ✓' : 'lock'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-[#111318] border border-zinc-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono text-zinc-400">Valor protegido no Mutex</div>
          <div className="text-xs text-zinc-300">Sem Data Race — resultado determinístico</div>
        </div>
        <motion.div
          key={completedThreads}
          initial={{ scale: 1.2, color: '#FB923C' }}
          animate={{ scale: 1, color: '#34D399' }}
          transition={SPRING}
          className="font-mono text-xl font-bold tabular-nums"
        >
          {completedThreads * 25}
        </motion.div>
      </div>
    </div>
  );
}

function RealAppsSlideVisual({
  activeVisualCue,
  audienceLevel = 'beginner',
}: {
  activeVisualCue?: string | null;
  audienceLevel?: AudienceLevel;
}) {
  const [selectedId, setSelectedId] = useState<string>(REAL_WORLD_APP_CASES[0].id);
  const [imgErr, setImgErr] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (activeVisualCue?.startsWith('app:')) {
      const target = activeVisualCue.slice(4);
      if (REAL_WORLD_APP_CASES.some((c) => c.id === target)) {
        setSelectedId(target);
      }
    }
  }, [activeVisualCue]);

  const current =
    REAL_WORLD_APP_CASES.find((c) => c.id === selectedId) ?? REAL_WORLD_APP_CASES[0];
  const isSynced = activeVisualCue === `app:${current.id}`;
  const isBeginner = audienceLevel === 'beginner';

  const shortTabs: Record<string, string> = {
    discord: 'Discord',
    cloudflare: 'Cloudflare',
    'os-kernels': 'Android / SO',
    'aws-firecracker': 'AWS',
    'figma-dropbox': 'Figma',
    'devtools-tauri': 'Tauri / Ruff',
  };

  return (
    <div
      className={`p-3.5 rounded-2xl liquid-surface space-y-2.5 transition-all ${
        isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
      }`}
    >
      <div className="flex flex-wrap gap-1.5">
        {REAL_WORLD_APP_CASES.map((app) => {
          const active = app.id === current.id;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => setSelectedId(app.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
              }`}
            >
              {shortTabs[app.id] ?? app.title}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={SPRING}
          className="space-y-2.5"
        >
          <div className="relative rounded-xl overflow-hidden border border-zinc-200/80 dark:border-white/10 aspect-[16/5.8] bg-zinc-950">
            {!imgErr[current.id] ? (
              <img
                src={current.image}
                alt={current.imageAlt}
                onError={() => setImgErr((prev) => ({ ...prev, [current.id]: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-mono text-zinc-400">
                {current.title}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-3 flex flex-col justify-end">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm sm:text-base text-white">
                  {current.title}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 font-mono text-[11px] text-emerald-300 font-semibold">
                  {current.headlineMetric}
                </span>
              </div>
              <div className="text-[11px] font-mono text-zinc-300 mt-0.5 truncate">
                {current.beforeTech} → {current.afterTech}
              </div>
            </div>
          </div>

          <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {isBeginner ? current.forBeginners : current.forAdvanced}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function CodeSpeedSlideVisual({
  activeVisualCue,
  audienceLevel = 'beginner',
}: {
  activeVisualCue?: string | null;
  audienceLevel?: AudienceLevel;
}) {
  const [mode, setMode] = useState<'speed' | 'ram' | 'code'>('speed');
  const [raceRun, setRaceRun] = useState(1);

  useEffect(() => {
    if (activeVisualCue === 'speed' || activeVisualCue === 'ram' || activeVisualCue === 'code') {
      setMode(activeVisualCue);
    }
  }, [activeVisualCue]);

  const isSynced = activeVisualCue === mode;
  const maxRam = 320;

  return (
    <div
      className={`p-3.5 rounded-2xl liquid-surface space-y-3 transition-all ${
        isSynced ? 'ring-1 ring-[#EA580C]/55' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['speed', 'Velocidade (CPU)'],
              ['ram', 'Consumo RAM'],
              ['code', 'Diff de Código'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                if (id === 'speed') setRaceRun((v) => v + 1);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                mode === id
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'speed' && (
          <button
            type="button"
            onClick={() => setRaceRun((v) => v + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-[11px] font-semibold"
          >
            <Play size={11} variant="Bold" />
            <span>Rever</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {mode === 'speed' && (
          <motion.div
            key={`speed-${raceRun}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="space-y-1.5"
          >
            {LANGUAGE_PERF_PROFILES.map((lang) => {
              // Relative throughput bar (inverse log-friendly width so Rust=100% and Python=12%)
              const speedScore =
                lang.id === 'rust'
                  ? 100
                  : lang.id === 'cpp'
                  ? 96
                  : lang.id === 'java'
                  ? 56
                  : lang.id === 'go'
                  ? 50
                  : lang.id === 'nodejs'
                  ? 28
                  : 10;
              return (
                <div key={lang.id} className="flex items-center gap-2 text-[11px] font-mono">
                  <span
                    className={`w-20 shrink-0 truncate ${
                      lang.highlight
                        ? 'font-bold text-[#C2410C] dark:text-[#FB923C]'
                        : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {lang.name}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: speedScore / 100 }}
                      transition={{
                        duration: Math.min(1.8, lang.raceDurationMs / 1800),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ transformOrigin: '0% 50%' }}
                      className={`h-full w-full rounded-full ${
                        lang.highlight
                          ? 'bg-gradient-to-r from-[#C2410C] to-[#FB923C]'
                          : lang.id === 'cpp'
                          ? 'bg-indigo-500'
                          : 'bg-zinc-500 dark:bg-zinc-400'
                      }`}
                    />
                  </div>
                  <span className="w-14 text-right tabular-nums font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
                    {lang.cpuFactor.toFixed(1)}×
                  </span>
                </div>
              );
            })}
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 pt-1">
              {audienceLevel === 'beginner'
                ? '1.0× = mais rápido possível. Python leva ~42× o tempo do Rust em cálculo puro.'
                : 'Referência CPU-bound (menor fator = mais rápido); detalhe completo e corrida no Portal.'}
            </p>
          </motion.div>
        )}

        {mode === 'ram' && (
          <motion.div
            key="ram-view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="space-y-1.5"
          >
            {[...LANGUAGE_PERF_PROFILES]
              .sort((a, b) => a.ramMb - b.ramMb)
              .map((lang) => {
                const pct = Math.max(6, Math.round((lang.ramMb / maxRam) * 100));
                return (
                  <div key={lang.id} className="flex items-center gap-2 text-[11px] font-mono">
                    <span
                      className={`w-20 shrink-0 truncate ${
                        lang.highlight
                          ? 'font-bold text-emerald-700 dark:text-emerald-400'
                          : 'text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {lang.name}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: '0% 50%' }}
                        className={`h-full w-full rounded-full ${
                          lang.highlight
                            ? 'bg-emerald-500'
                            : lang.ramMb >= 200
                            ? 'bg-red-500/80'
                            : 'bg-zinc-500 dark:bg-zinc-400'
                        }`}
                      />
                    </div>
                    <span className="w-16 text-right tabular-nums font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
                      ~{lang.ramMb} MB
                    </span>
                  </div>
                );
              })}
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 pt-1">
              API Web típica sob carga: menor consumo de RAM = muito menos custo em nuvem.
            </p>
          </motion.div>
        )}

        {mode === 'code' && (
          <motion.div
            key="code-diff-view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono"
          >
            <div className="p-2.5 rounded-xl bg-[#111318] border border-red-500/35 space-y-1">
              <div className="flex items-center justify-between text-red-400 font-semibold">
                <span>Python / JS</span>
                <span>Crash em produção</span>
              </div>
              <pre className="text-zinc-300 whitespace-pre-wrap leading-snug">{`nome = buscar_user(99) # None
print(nome.upper())
# AttributeError / TypeError!`}</pre>
            </div>
            <div className="p-2.5 rounded-xl bg-[#111318] border border-emerald-500/40 space-y-1">
              <div className="flex items-center justify-between text-emerald-400 font-semibold">
                <span>Rust (Option)</span>
                <span>100% seguro</span>
              </div>
              <pre className="text-zinc-200 whitespace-pre-wrap leading-snug">{`match buscar_user(99) {
  Some(n) => println!("{}", n),
  None => println!("Sem crash!"),
}`}</pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EcosystemLaunchVisual({
  onEnterRustLab,
  activeVisualCue,
}: {
  onEnterRustLab?: () => void;
  activeVisualCue?: string | null;
}) {
  const modules = [
    { icon: Book1, title: 'Apps Reais & Glossário A–Z', desc: 'Casos reais com imagens (Discord, Cloudflare, AWS) e 28 termos explicados.' },
    { icon: Code1, title: 'Diff de Código & Corrida', desc: 'Compare Rust vs Python/JS/C++/Java/Go, RAM, p99 e quando usar.' },
    { icon: Game, title: 'Arena de Jogos & Memória', desc: '4 jogos interativos com XP e simulador Stack/Heap/Borrow passo a passo.' },
    { icon: Ram2, title: 'Playground & Benchmarks', desc: 'Compilador rustc real, sala WebSocket e comparativo de crates.' },
  ];

  const highlightedIdx = activeVisualCue?.startsWith('module:')
    ? Number(activeVisualCue.split(':')[1])
    : -1;

  return (
    <div className="p-4 rounded-2xl liquid-surface space-y-3.5">
      <div className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
        O que espera a turma no Sistema RustLab Completo
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {modules.map((m, i) => {
          const Icon = m.icon;
          const isFocused = i === highlightedIdx;
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, ...SPRING }}
              whileHover={{ y: -2 }}
              className={`p-3 rounded-xl border space-y-1 transition-all ${
                isFocused
                  ? 'bg-[#EA580C]/10 border-[#EA580C] ring-1 ring-[#EA580C]/35'
                  : 'bg-zinc-100/80 dark:bg-zinc-900/80 border-zinc-200/80 dark:border-white/10'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-950 dark:text-white">
                <Icon size={15} variant="Bold" className="text-[#EA580C] shrink-0" />
                <span>{m.title}</span>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {m.desc}
              </p>
            </motion.div>
          );
        })}
      </div>

      {onEnterRustLab && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          onClick={onEnterRustLab}
          className="w-full py-3 px-4 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#EA580C]/25 transition-colors"
        >
          <span>Abrir Sistema RustLab Completo</span>
          <ArrowRight2 size={17} />
        </motion.button>
      )}
    </div>
  );
}

export function KeynoteSlideVisuals({
  type,
  onEnterRustLab,
  activeVisualCue,
  audienceLevel = 'beginner',
}: KeynoteSlideVisualsProps) {
  switch (type) {
    case 'opening-dilemma':
      return <OpeningDilemmaVisual activeVisualCue={activeVisualCue} />;
    case 'history-adoption':
      return <HistoryAdoptionVisual activeVisualCue={activeVisualCue} />;
    case 'real-apps':
      return (
        <RealAppsSlideVisual
          activeVisualCue={activeVisualCue}
          audienceLevel={audienceLevel}
        />
      );
    case 'code-speed':
      return (
        <CodeSpeedSlideVisual
          activeVisualCue={activeVisualCue}
          audienceLevel={audienceLevel}
        />
      );
    case 'stack-heap':
      return <StackHeapVisual activeVisualCue={activeVisualCue} />;
    case 'ownership-move':
      return <OwnershipMoveVisual activeVisualCue={activeVisualCue} />;
    case 'borrowing-rules':
      return <BorrowingRulesVisual activeVisualCue={activeVisualCue} />;
    case 'option-result':
      return <OptionResultVisual activeVisualCue={activeVisualCue} />;
    case 'concurrency-llvm':
      return <ConcurrencyLlvmVisual activeVisualCue={activeVisualCue} />;
    case 'ecosystem-launch':
      return (
        <EcosystemLaunchVisual
          onEnterRustLab={onEnterRustLab}
          activeVisualCue={activeVisualCue}
        />
      );
  }
}
