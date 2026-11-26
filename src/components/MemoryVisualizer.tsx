import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  Refresh,
  ArrowLeft2,
  ArrowRight2,
  Ram2,
  ShieldTick,
  Warning2,
  InfoCircle,
  Cpu,
  TickCircle,
  CloseCircle,
} from 'iconsax-react';
import {
  MEMORY_PRESETS,
  analyzeCustomRustCode,
  type MemoryPreset,
  type OwnershipStatus,
} from '../utils/memoryModel';

function getStatusMeta(status: OwnershipStatus) {
  switch (status) {
    case 'owned':
      return {
        label: 'Ativo (Dono)',
        ring: 'border-emerald-500/40 bg-emerald-500/8',
        text: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'moved':
      return {
        label: 'Movido (Inválido)',
        ring: 'border-zinc-400/40 bg-zinc-500/8 opacity-65',
        text: 'text-zinc-500 dark:text-zinc-400 line-through',
      };
    case 'borrowed_shared':
      return {
        label: 'Emprestado (&T)',
        ring: 'border-sky-500/45 bg-sky-500/8',
        text: 'text-sky-700 dark:text-sky-300',
      };
    case 'borrowed_mut':
      return {
        label: 'Emprestado (&mut)',
        ring: 'border-amber-500/50 bg-amber-500/10',
        text: 'text-amber-700 dark:text-amber-300',
      };
    case 'dropped':
      return {
        label: 'Drop Executado',
        ring: 'border-zinc-400/30 bg-zinc-500/5 opacity-55',
        text: 'text-zinc-500 dark:text-zinc-400',
      };
    case 'error':
      return {
        label: 'Conflito Borrow Checker',
        ring: 'border-red-500/60 bg-red-500/12',
        text: 'text-red-700 dark:text-red-300',
      };
  }
}

export function MemoryVisualizer() {
  const [selectedPresetId, setSelectedPresetId] = useState<MemoryPreset['id']>('ownership');
  const [code, setCode] = useState<string>(MEMORY_PRESETS[0].code);
  const [stepIdx, setStepIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Real rustc verification result
  const [rustcChecking, setRustcChecking] = useState(false);
  const [rustcResult, setRustcResult] = useState<{
    success: boolean;
    stdout: string;
    stderr: string;
  } | null>(null);

  const steps = useMemo(() => analyzeCustomRustCode(code), [code]);
  const safeIdx = Math.min(stepIdx, Math.max(steps.length - 1, 0));
  const currentStep = steps[safeIdx] ?? steps[0];

  const handleSelectPreset = (preset: MemoryPreset) => {
    setIsPlaying(false);
    setSelectedPresetId(preset.id);
    setCode(preset.code);
    setStepIdx(0);
    setRustcResult(null);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const verifyWithRealRustc = async () => {
    setRustcChecking(true);
    setRustcResult(null);
    try {
      const resp = await fetch('/api/rust/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, channel: 'stable', mode: 'debug' }),
      });
      const data = await resp.json();
      setRustcResult({
        success: Boolean(data.success),
        stdout: data.stdout || '',
        stderr: data.stderr || data.error || '',
      });
    } catch {
      setRustcResult({
        success: false,
        stdout: '',
        stderr: 'Não foi possível conectar ao serviço de compilação rustc.',
      });
    } finally {
      setRustcChecking(false);
    }
  };

  const lines = code.split('\n');

  return (
    <section
      id="memoria"
      className="py-16 lg:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Laboratório de Semântica de Memória
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              RUST MEMORY VISUALIZER
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-3xl">
              Acompanhe passo a passo Stack, Heap, transferência de Ownership, Borrowing (&amp;T / &amp;mut T), lifetimes e conflitos do Borrow Checker.
            </p>
          </div>

          {/* Preset Selector */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl liquid-surface max-w-full">
            {MEMORY_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id && code.trim() === preset.code.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#EA580C] text-white font-semibold'
                      : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/8'
                  }`}
                >
                  {preset.label.split('—')[0].trim()} · {preset.badgeText}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conceptual Model Transparency Banner */}
        <div className="mb-6 p-3.5 rounded-xl liquid-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-300">
          <div className="flex items-start sm:items-center gap-2.5">
            <InfoCircle size={17} className="text-[#EA580C] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Modelo conceitual didático:</strong> esta animação ilustra a semântica de ownership e borrowing de Rust (não é um inspetor de memória física). Use <strong>Verificar no rustc real</strong> para diagnóstico oficial do compilador.
            </span>
          </div>
          <button
            type="button"
            onClick={verifyWithRealRustc}
            disabled={rustcChecking}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-60"
          >
            <Cpu size={15} />
            <span>{rustcChecking ? 'Compilando no rustc...' : 'Verificar no rustc real'}</span>
          </button>
        </div>

        {/* 3-Area Interactive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* AREA 1: Code Editor & Playback Controls */}
          <div className="lg:col-span-4 min-w-0 liquid-glass rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-white/10 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                1. Código Rust (Editável)
              </span>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                Linha {currentStep?.line ?? 1}
              </span>
            </div>

            {/* Line-highlighted Interactive View + Editable Textarea */}
            <div className="bg-[#111318] p-3 font-mono text-xs flex-1 space-y-2 min-w-0">
              <div className="rounded-lg border border-white/10 p-2 max-h-48 overflow-auto rust-scroll">
                {lines.map((lineText, idx) => {
                  const ln = idx + 1;
                  const activeLine = currentStep?.line === ln;
                  return (
                    <div
                      key={ln}
                      className={`flex items-center gap-2.5 px-2 py-0.5 rounded transition-colors ${
                        activeLine
                          ? currentStep?.isError
                            ? 'bg-red-500/25 text-red-100'
                            : 'bg-[#EA580C]/25 text-white'
                          : 'text-zinc-400'
                      }`}
                    >
                      <span className="w-4 text-right text-zinc-600 select-none tabular-nums">{ln}</span>
                      <span className="whitespace-pre">{lineText || ' '}</span>
                    </div>
                  );
                })}
              </div>

              <label htmlFor="memory-code-editor" className="block text-[11px] text-zinc-400 pt-1">
                Edite o código abaixo para testar novos moves, borrows (&amp;) e clones:
              </label>
              <textarea
                id="memory-code-editor"
                value={code}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCode(e.target.value);
                  setStepIdx(0);
                  setRustcResult(null);
                }}
                spellCheck={false}
                rows={7}
                className="w-full rounded-lg bg-zinc-950/90 border border-white/10 p-3 text-xs font-mono text-zinc-100 focus:outline-2 focus:outline-[#EA580C] resize-y"
              />
            </div>

            {/* Step Playback Controls */}
            <div className="p-3 border-t border-zinc-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pausar animação' : 'Reproduzir passo a passo'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold"
                >
                  {isPlaying ? <Pause size={15} variant="Bold" /> : <Play size={15} variant="Bold" />}
                  <span>{isPlaying ? 'Pausar' : 'Executar'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                  disabled={safeIdx === 0}
                  aria-label="Retroceder passo"
                  className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
                >
                  <ArrowLeft2 size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.min(steps.length - 1, s + 1));
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  aria-label="Avançar passo"
                  className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
                >
                  <ArrowRight2 size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  aria-label="Reiniciar visualização"
                  className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200"
                >
                  <Refresh size={16} />
                </button>
              </div>

              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                Passo {safeIdx + 1}/{steps.length}
              </span>
            </div>
          </div>

          {/* AREA 2: Animated Stack & Heap Memory Canvas */}
          <div className="lg:col-span-5 min-w-0 liquid-glass rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                <Ram2 size={16} className="text-[#EA580C]" />
                <span>2. Visualização de Memória (Stack &amp; Heap)</span>
              </div>
              {currentStep?.activeLifetime && (
                <span className="font-mono text-xs text-[#C2410C] dark:text-[#FB923C]">
                  Lifetime ativo: {currentStep.activeLifetime}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {/* STACK Column */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 p-3.5 flex flex-col">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Stack Frame (main)
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500">LIFO</span>
                </div>

                {currentStep.stack.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 my-auto text-center py-6">
                    Nenhuma variável alocada neste instante.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    <AnimatePresence mode="popLayout">
                      {currentStep.stack.map((slot) => {
                        const meta = getStatusMeta(slot.status);
                        return (
                          <motion.div
                            key={slot.id}
                            layout
                            initial={{ opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                            className={`rounded-xl border p-3 transition-colors duration-200 ${meta.ring}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`font-mono text-xs font-bold ${meta.text}`}>
                                {slot.mutable ? 'mut ' : ''}
                                {slot.name}: {slot.typeName}
                              </span>
                              <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                                {meta.label}
                              </span>
                            </div>
                            <p className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300 mt-1.5">
                              {slot.valueSummary}
                            </p>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* HEAP Column */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 p-3.5 flex flex-col">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Heap (Alocações Dinâmicas)
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500">RAII / Drop</span>
                </div>

                {currentStep.heap.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 my-auto text-center py-6">
                    Nenhuma alocação na Heap ativa (dados vivem na Stack).
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    <AnimatePresence mode="popLayout">
                      {currentStep.heap.map((blk) => (
                        <motion.div
                          key={blk.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: blk.alive ? 1 : 0.55, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                          className={`rounded-xl border p-3 transition-colors duration-200 ${
                            blk.alive
                              ? 'border-[#EA580C]/45 bg-[#EA580C]/8'
                              : 'border-zinc-300 dark:border-zinc-800 bg-zinc-200/40 dark:bg-zinc-900/40'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                              {blk.address} · {blk.typeName}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                blk.alive ? 'text-[#C2410C] dark:text-[#FB923C]' : 'text-zinc-500'
                              }`}
                            >
                              {blk.alive ? `Dono: ${blk.ownerName}` : 'Desalocado'}
                            </span>
                          </div>
                          <div className="mt-2 font-mono text-xs px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800">
                            {blk.content}
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-zinc-500 tabular-nums">
                            <span>len: {blk.length}</span>
                            <span>cap: {blk.capacity}</span>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>

            {/* Active Ownership & Borrow Relations SVG Strip */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/60 p-3">
              <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-2">
                Relações de Ownership e Empréstimo no passo atual
              </p>
              {currentStep.relations.length === 0 ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Nenhuma transferência de move ou empréstimo ativo neste passo.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {currentStep.relations.map((rel) => (
                    <motion.div
                      key={rel.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono ${
                        rel.conflict
                          ? 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/40'
                          : rel.kind === 'move'
                          ? 'bg-[#EA580C]/12 text-[#C2410C] dark:text-[#FB923C]'
                          : rel.kind === 'mut'
                          ? 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
                          : 'bg-sky-500/12 text-sky-800 dark:text-sky-300'
                      }`}
                    >
                      <span>
                        {rel.fromVar} ───▶ {rel.toVar}
                      </span>
                      <span className="font-sans font-semibold">{rel.label}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AREA 3: Step Explanation & Real Compiler Output */}
          <div className="lg:col-span-3 min-w-0 liquid-glass rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                <ShieldTick size={16} className="text-[#EA580C]" />
                <span>3. Explicação da Execução</span>
              </div>

              <div className="text-xs font-medium text-[#C2410C] dark:text-[#FB923C]">
                {currentStep.ruleTag}
              </div>

              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white leading-snug">
                {currentStep.title}
              </h3>

              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {currentStep.explanation}
              </p>

              {currentStep.isError && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-300">
                    <Warning2 size={16} variant="Bold" />
                    <span>Regra Violada (Borrow Checker)</span>
                  </div>
                  <p className="font-mono text-[11px] text-red-800 dark:text-red-200 break-words">
                    {currentStep.errorTitle}
                  </p>
                  <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed">
                    {currentStep.errorRule}
                  </p>
                </div>
              )}
            </div>

            {/* Real rustc verification box */}
            {rustcResult && (
              <div
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                  rustcResult.success
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                    : 'bg-red-500/10 border-red-500/35 text-red-800 dark:text-red-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {rustcResult.success ? <TickCircle size={15} variant="Bold" /> : <CloseCircle size={15} variant="Bold" />}
                  <span>
                    {rustcResult.success ? 'Compilado e executado no rustc' : 'Erro reportado pelo rustc'}
                  </span>
                </div>
                {rustcResult.stdout && (
                  <pre className="font-mono text-[11px] whitespace-pre-wrap break-words opacity-90">
                    {rustcResult.stdout}
                  </pre>
                )}
                {rustcResult.stderr && (
                  <pre className="font-mono text-[11px] whitespace-pre-wrap break-words opacity-85 max-h-36 overflow-y-auto rust-scroll">
                    {rustcResult.stderr}
                  </pre>
                )}
              </div>
            )}

            {/* Step timeline pills */}
            <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800">
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                Saltar para etapa
              </p>
              <div className="flex flex-wrap gap-1.5">
                {steps.map((st, i) => (
                  <button
                    key={st.stepNumber}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(i);
                    }}
                    className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold transition-colors ${
                      i === safeIdx
                        ? st.isError
                          ? 'bg-red-600 text-white'
                          : 'bg-[#EA580C] text-white'
                        : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
