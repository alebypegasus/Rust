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

interface KeynoteSlideVisualsProps {
  type: KeynoteVisualType;
  onEnterRustLab?: () => void;
}

const SPRING = { type: 'spring' as const, stiffness: 320, damping: 28 };

function OpeningDilemmaVisual() {
  const [selected, setSelected] = useState<'cpp' | 'gc' | 'rust'>('rust');
  const [imgErr, setImgErr] = useState(false);

  const items = [
    {
      id: 'cpp' as const,
      name: 'C / C++',
      speed: 98,
      safety: 32,
      gc: 'Sem GC',
      summary: 'Velocidade máxima, porém vulnerável a Use-After-Free e Buffer Overflow.',
    },
    {
      id: 'gc' as const,
      name: 'Java / Go / Python',
      speed: 62,
      safety: 86,
      gc: 'Com GC',
      summary: 'Segurança em tempo de execução, porém com pausas do Garbage Collector e mais RAM.',
    },
    {
      id: 'rust' as const,
      name: 'Rust (LLVM + Borrow Checker)',
      speed: 98,
      safety: 99,
      gc: 'Sem GC · Seguro',
      summary: 'Binário nativo com velocidade de C/C++ e segurança provada antes de rodar.',
    },
  ];

  const active = items.find((i) => i.id === selected) ?? items[2];

  return (
    <div className="space-y-2.5">
      <div className="relative rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-white/10 aspect-[16/5.2] bg-zinc-900">
        {!imgErr ? (
          <motion.img
            initial={{ scale: 1.06, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7 }}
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-3.5">
          <div className="w-full flex items-center justify-between gap-2 text-xs text-zinc-100">
            <span className="font-semibold">Quebrando o dilema clássico da computação</span>
            <span className="font-mono text-[#FB923C]">LLVM · Zero GC</span>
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
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelected(item.id)}
              className={`relative p-2.5 rounded-xl border text-left transition-colors ${
                isSelected
                  ? 'border-[#EA580C] bg-[#EA580C]/12 text-zinc-950 dark:text-white'
                  : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40'
              }`}
            >
              <div className="text-xs font-bold leading-snug">{item.name.split(' ')[0]}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{item.gc}</div>
            </motion.button>
          );
        })}
      </div>

      {/* Animated Bars */}
      <motion.div
        key={active.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING}
        className="p-3.5 rounded-2xl liquid-surface space-y-2.5"
      >
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <span>{active.name}</span>
          <span className="font-mono text-[#C2410C] dark:text-[#FB923C]">{active.gc}</span>
        </div>

        <div className="space-y-2.5">
          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <Flash size={13} variant="Bold" className="text-[#EA580C]" />
                Performance Nativa
              </span>
              <span className="tabular-nums text-zinc-900 dark:text-zinc-100">{active.speed}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: active.speed / 100 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full rounded-full bg-[#EA580C]"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <ShieldTick size={13} variant="Bold" className="text-emerald-500" />
                Segurança de Memória
              </span>
              <span className="tabular-nums text-zinc-900 dark:text-zinc-100">{active.safety}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: active.safety / 100 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full rounded-full bg-emerald-500"
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">{active.summary}</p>
      </motion.div>
    </div>
  );
}

function HistoryAdoptionVisual() {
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
  const current = milestones[activeIdx];
  const companies = ['Linux Kernel', 'Google Android', 'Microsoft Windows', 'AWS Firecracker', 'Discord', 'Cloudflare'];

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl liquid-surface space-y-4">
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
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveIdx(idx)}
                className={`relative py-2 px-1.5 rounded-xl font-mono text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#EA580C] text-white'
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
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={SPRING}
            className="p-4 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-white/10"
          >
            <div className="text-xs font-mono text-[#C2410C] dark:text-[#FB923C] font-semibold">
              Marco {current.year}
            </div>
            <div className="font-display text-lg font-bold text-zinc-950 dark:text-white mt-0.5">
              {current.title}
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
              {current.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-4 rounded-2xl liquid-surface space-y-3">
        <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Onde Rust roda em produção hoje
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {companies.map((c, idx) => (
            <motion.div
              key={c}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.06, ...SPRING }}
              whileHover={{ scale: 1.03 }}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/10 text-xs font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-2"
            >
              <TickCircle size={14} variant="Bold" className="text-[#EA580C] shrink-0" />
              <span className="truncate">{c}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StackHeapVisual() {
  const [expanded, setExpanded] = useState(false);

  const text = expanded ? 'Rust na Prática' : 'Rust';
  const len = text.length;
  const cap = expanded ? 16 : 4;

  return (
    <div className="p-5 rounded-2xl liquid-surface space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Ram2 size={16} className="text-[#EA580C]" />
          <span>Simulador ao Vivo: Stack vs Heap</span>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setExpanded((e) => !e)}
          className="px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap"
        >
          {expanded ? 'Resetar String' : 'Executar push_str()'}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Stack */}
        <div className="p-3.5 rounded-xl bg-zinc-100/90 dark:bg-[#111318] border border-zinc-200 dark:border-zinc-800 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>STACK (LIFO · Rápida)</span>
            <span>Fixo</span>
          </div>

          <motion.div
            layout
            className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-mono text-xs"
          >
            <div className="text-[#C2410C] dark:text-[#FB923C] font-semibold">nota: i32</div>
            <div className="text-zinc-700 dark:text-zinc-300 mt-0.5">valor = 10 (4 bytes)</div>
          </motion.div>

          <motion.div
            layout
            transition={SPRING}
            className="p-2.5 rounded-lg bg-[#EA580C]/10 border border-[#EA580C]/40 font-mono text-xs"
          >
            <div className="text-[#C2410C] dark:text-[#FB923C] font-semibold">curso: String</div>
            <div className="text-zinc-800 dark:text-zinc-200 mt-1 space-y-0.5 tabular-nums">
              <div>ptr → {expanded ? '0x7B40' : '0x4F20'}</div>
              <div>len = {len} · cap = {cap}</div>
            </div>
          </motion.div>
        </div>

        {/* Heap */}
        <div className="p-3.5 rounded-xl bg-zinc-100/90 dark:bg-[#111318] border border-zinc-200 dark:border-zinc-800 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>HEAP (Dinâmica)</span>
            <span>{expanded ? 'Realocado' : 'Inicial'}</span>
          </div>

          <motion.div
            layout
            transition={SPRING}
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/40 font-mono text-xs space-y-2"
          >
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
                ? 'A String cresceu na Heap e o ponteiro na Stack foi atualizado com segurança.'
                : 'Apenas o ponteiro fica na Stack; os caracteres vivem na Heap.'}
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function OwnershipMoveVisual() {
  const [step, setStep] = useState<0 | 1 | 2>(1);

  return (
    <div className="p-5 rounded-2xl liquid-surface space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Animação de Ownership: Move &amp; Drop
        </span>
        <div className="flex items-center gap-1.5">
          {(['1. Alocar a', '2. Move → b', '3. Drop(b)'] as const).map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx as 0 | 1 | 2)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                step === idx
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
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
          animate={{
            opacity: step === 0 ? 1 : 0.48,
            scale: step === 0 ? 1 : 0.97,
          }}
          transition={SPRING}
          className={`p-3.5 rounded-xl border font-mono text-xs space-y-2 ${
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
          animate={{
            opacity: step === 1 ? 1 : step === 2 ? 0.45 : 0.4,
            scale: step === 1 ? 1 : 0.97,
          }}
          transition={SPRING}
          className={`p-3.5 rounded-xl border font-mono text-xs space-y-2 ${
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
        animate={{
          opacity: step === 2 ? 0.35 : 1,
          scale: step === 2 ? 0.96 : 1,
        }}
        transition={SPRING}
        className="p-3.5 rounded-xl bg-[#111318] border border-zinc-800 font-mono text-xs flex items-center justify-between gap-3"
      >
        <div>
          <div className="text-zinc-400 text-[11px]">HEAP · 0x90A0</div>
          <div className="text-zinc-100 font-bold mt-0.5">
            {step === 2 ? '[Memória devolvida ao SO — zero vazamento]' : '"Seminário Rust"'}
          </div>
        </div>
        <span
          className={`text-[11px] font-sans font-semibold ${
            step === 2 ? 'text-zinc-400' : 'text-emerald-400'
          }`}
        >
          {step === 0 ? 'Dono: a' : step === 1 ? 'Dono: b' : 'Liberada 1x'}
        </span>
      </motion.div>
    </div>
  );
}

function BorrowingRulesVisual() {
  const [mode, setMode] = useState<'readers' | 'writer' | 'conflict'>('readers');

  return (
    <div className="p-5 rounded-2xl liquid-surface space-y-4">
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
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Central Resource */}
      <motion.div
        key={mode}
        animate={mode === 'conflict' ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        className={`p-4 rounded-xl border text-center space-y-2 ${
          mode === 'conflict'
            ? 'border-red-500/60 bg-red-500/10'
            : mode === 'writer'
            ? 'border-[#EA580C]/60 bg-[#EA580C]/10'
            : 'border-emerald-500/50 bg-emerald-500/10'
        }`}
      >
        <div className="font-mono text-xs font-bold text-zinc-950 dark:text-white">
          let mut tema = String::from(&quot;Borrow Checker&quot;);
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {mode === 'readers' &&
            ['&tema (r1)', '&tema (r2)', '&tema (r3)'].map((r, i) => (
              <motion.span
                key={r}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, ...SPRING }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-mono text-[11px]"
              >
                {r} · OK
              </motion.span>
            ))}

          {mode === 'writer' && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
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
          <CloseCircle size={16} variant="Bold" className="text-red-500 shrink-0 mt-0.5" />
        ) : (
          <TickCircle size={16} variant="Bold" className="text-emerald-500 shrink-0 mt-0.5" />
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

function OptionResultVisual() {
  const [scenario, setScenario] = useState<'some' | 'none' | 'err'>('some');

  const scenarios = {
    some: {
      input: 'Some(10)',
      branch: 'Some(n) => println!("Nota máxima: {}!", n)',
      output: 'Saída segura: "Nota máxima: 10!"',
      ok: true,
    },
    none: {
      input: 'None',
      branch: 'None => println!("Aluno ainda sem avaliação.")',
      output: 'Saída segura: zero NullPointerException!',
      ok: true,
    },
    err: {
      input: 'Err("timeout")',
      branch: 'Err(e) => recuperar_com_plano_b(e)',
      output: 'Erro tratado explicitamente pelo tipo Result<T, E>.',
      ok: false,
    },
  };

  const current = scenarios[scenario];

  return (
    <div className="p-5 rounded-2xl liquid-surface space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Roteador Exaustivo de Pattern Matching
        </span>
        <div className="flex gap-1.5">
          {(['some', 'none', 'err'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScenario(s)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition-colors ${
                scenario === s
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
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
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={SPRING}
          className="space-y-2.5"
        >
          <div className="p-3 rounded-xl bg-[#111318] border border-zinc-800 font-mono text-xs text-zinc-200">
            <div className="text-zinc-500 text-[11px]">Valor recebido no match:</div>
            <div className="text-[#FB923C] font-bold mt-0.5">{current.input}</div>
          </div>

          <div className="flex justify-center text-[#EA580C] font-mono text-xs">↓ braço ativado</div>

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 font-mono text-xs text-emerald-900 dark:text-emerald-200">
            {current.branch}
          </div>

          <div className="text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-2 pt-1">
            <ShieldTick size={15} variant="Bold" className="text-emerald-500 shrink-0" />
            <span>{current.output}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ConcurrencyLlvmVisual() {
  const [running, setRunning] = useState(false);
  const [completedThreads, setCompletedThreads] = useState(4);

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

  return (
    <div className="p-5 rounded-2xl liquid-surface space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Cpu size={16} className="text-[#EA580C]" />
          <span>4 Threads + Arc&lt;Mutex&lt;i32&gt;&gt;</span>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setRunning(true)}
          disabled={running}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold disabled:opacity-60"
        >
          <Play size={13} variant="Bold" />
          <span>{running ? 'Executando...' : 'Disparar 4 Threads'}</span>
        </motion.button>
      </div>

      <div className="space-y-2">
        {[1, 2, 3, 4].map((t) => {
          const done = completedThreads >= t;
          return (
            <div key={t} className="flex items-center gap-3 text-xs font-mono">
              <span className="w-16 text-zinc-500 dark:text-zinc-400 shrink-0">Thread {t}</span>
              <div className="flex-1 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: done ? 1 : 0.15 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: '0% 50%' }}
                  className={`h-full w-full rounded-full ${
                    done ? 'bg-emerald-500' : 'bg-[#EA580C]'
                  }`}
                />
              </div>
              <span className="w-12 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                {done ? '+25 ✓' : 'lock'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="p-3.5 rounded-xl bg-[#111318] border border-zinc-800 flex items-center justify-between">
        <div>
          <div className="text-[11px] font-mono text-zinc-400">Valor protegido no Mutex</div>
          <div className="text-xs text-zinc-300 mt-0.5">Sem Data Race — resultado determinístico</div>
        </div>
        <motion.div
          key={completedThreads}
          initial={{ scale: 1.25, color: '#FB923C' }}
          animate={{ scale: 1, color: '#34D399' }}
          transition={SPRING}
          className="font-mono text-2xl font-bold tabular-nums"
        >
          {completedThreads * 25}
        </motion.div>
      </div>
    </div>
  );
}

function EcosystemLaunchVisual({ onEnterRustLab }: { onEnterRustLab?: () => void }) {
  const modules = [
    { icon: Book1, title: 'Guia & Universo Rust', desc: 'História, conceitos e trilha completa do iniciante ao avançado.' },
    { icon: Game, title: 'Arena de Jogos & Batalha', desc: '4 jogos interativos com XP, sequência e competição em sala.' },
    { icon: Ram2, title: 'Memory Visualizer', desc: 'Inspecione Stack, Heap, Move e Borrow Checker passo a passo.' },
    { icon: Code1, title: 'Playground & Benchmarks', desc: 'Compilador rustc real, sala WebSocket e comparativo de crates.' },
  ];

  return (
    <div className="p-5 rounded-2xl liquid-surface space-y-4">
      <div className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
        O que espera a turma no Sistema RustLab Completo
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {modules.map((m, i) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, ...SPRING }}
              whileHover={{ y: -2 }}
              className="p-3.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-white/10 space-y-1"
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
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onEnterRustLab}
          className="w-full py-3.5 px-5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-[#EA580C]/25 transition-colors"
        >
          <span>Abrir Sistema RustLab Completo</span>
          <ArrowRight2 size={18} />
        </motion.button>
      )}
    </div>
  );
}

export function KeynoteSlideVisuals({ type, onEnterRustLab }: KeynoteSlideVisualsProps) {
  switch (type) {
    case 'opening-dilemma':
      return <OpeningDilemmaVisual />;
    case 'history-adoption':
      return <HistoryAdoptionVisual />;
    case 'stack-heap':
      return <StackHeapVisual />;
    case 'ownership-move':
      return <OwnershipMoveVisual />;
    case 'borrowing-rules':
      return <BorrowingRulesVisual />;
    case 'option-result':
      return <OptionResultVisual />;
    case 'concurrency-llvm':
      return <ConcurrencyLlvmVisual />;
    case 'ecosystem-launch':
      return <EcosystemLaunchVisual onEnterRustLab={onEnterRustLab} />;
  }
}
