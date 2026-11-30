import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flash,
  Ram2,
  Activity,
  Cpu,
  Play,
  Refresh,
  LampCharge,
  ShieldTick,
  Warning2,
  TickCircle,
  InfoCircle,
} from 'iconsax-react';
import {
  LANGUAGE_PERF_PROFILES,
  P99_LATENCY_SERIES,
  TAURI_VS_ELECTRON_METRICS,
  PRACTICAL_IMPACT_SCENARIOS,
  WHEN_TO_USE_RUST,
  WHEN_NOT_TO_USE_RUST,
} from '../data/speedComparisonData';
import { useClassroom } from '../context/ClassroomContext';
import { InlineCodeText } from './InlineCodeText';
import { RUST_SPRING, SpotlightCard } from './MotionReveal';

type SpeedTab = 'cpu-race' | 'ram' | 'p99-gc' | 'cold-desktop' | 'when-to-use';

export function MultiLangSpeedLab() {
  const { audienceLevel, setAudienceLevel } = useClassroom();
  const [activeTab, setActiveTab] = useState<SpeedTab>('cpu-race');
  const [raceRunId, setRaceRunId] = useState(1);
  const [isRacing, setIsRacing] = useState(false);
  const [raceElapsedMs, setRaceElapsedMs] = useState(4200);
  const [selectedTick, setSelectedTick] = useState<number>(21);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    PRACTICAL_IMPACT_SCENARIOS[0].id
  );

  const rafRef = useRef<number | null>(null);
  const isBeginner = audienceLevel === 'beginner';

  const startRace = () => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    setRaceRunId((v) => v + 1);
    setIsRacing(true);
    setRaceElapsedMs(0);

    const startTime = performance.now();
    const maxDuration = 4250;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= maxDuration) {
        setRaceElapsedMs(maxDuration);
        setIsRacing(false);
        rafRef.current = null;
        return;
      }
      setRaceElapsedMs(elapsed);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const selectedPoint =
    P99_LATENCY_SERIES.find((p) => p.tick === selectedTick) ?? P99_LATENCY_SERIES[20];
  const activeScenario =
    PRACTICAL_IMPACT_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
    PRACTICAL_IMPACT_SCENARIOS[0];

  const maxRam = Math.max(...LANGUAGE_PERF_PROFILES.map((l) => l.ramMb));
  const maxColdStart = Math.max(...LANGUAGE_PERF_PROFILES.map((l) => l.coldStartMs));

  // SVG chart coordinates for p99 latency series
  const svgW = 720;
  const svgH = 220;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const maxLatencyMs = 120;

  const xForIndex = (idx: number) =>
    padL + (idx / (P99_LATENCY_SERIES.length - 1)) * (svgW - padL - padR);
  const yForMs = (ms: number) =>
    svgH - padB - (Math.min(ms, maxLatencyMs) / maxLatencyMs) * (svgH - padT - padB);

  const rustPath = P99_LATENCY_SERIES.map(
    (pt, i) => `${i === 0 ? 'M' : 'L'} ${xForIndex(i).toFixed(1)} ${yForMs(pt.rustMs).toFixed(1)}`
  ).join(' ');
  const gcPath = P99_LATENCY_SERIES.map(
    (pt, i) => `${i === 0 ? 'M' : 'L'} ${xForIndex(i).toFixed(1)} ${yForMs(pt.gcLangMs).toFixed(1)}`
  ).join(' ');

  return (
    <section
      id="velocidade"
      className="py-16 sm:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="rust-container space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C]/12 border border-[#EA580C]/25 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
              <Flash size={14} variant="Bold" />
              <span>Velocidade, Memória RAM, Latência p99 &amp; Energia</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-zinc-950 dark:text-white text-balance">
              Quão mais rápido (e econômico) Rust realmente é?
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {isBeginner
                ? 'Veja na prática — com uma corrida animada e gráficos simples — por que um programa em Rust termina antes, usa menos memória RAM e não dá travadinhas.'
                : 'Comparativo multi-dimensional de throughput CPU, consumo de memória sob carga, tail-latency p99 (pausas de GC), cold start e trade-offs arquiteturais reais.'}
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl liquid-surface border border-zinc-200/80 dark:border-zinc-800 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setAudienceLevel('beginner')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                isBeginner
                  ? 'bg-[#EA580C] text-white'
                  : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <LampCharge size={14} variant="Bold" />
              <span>Simples (Leigos)</span>
            </button>
            <button
              type="button"
              onClick={() => setAudienceLevel('advanced')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                !isBeginner
                  ? 'bg-[#EA580C] text-white'
                  : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <Cpu size={14} variant="Bold" />
              <span>Avançado (Engenharia)</span>
            </button>
          </div>
        </div>

        {/* Honest Reference Methodology Notice */}
        <div className="p-3.5 rounded-2xl liquid-surface border border-zinc-200/80 dark:border-zinc-800 flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
          <InfoCircle size={16} className="text-[#EA580C] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-zinc-900 dark:text-zinc-100">Transparência metodológica:</strong>{' '}
            Os gráficos abaixo consolidam <strong>faixas de referência da indústria</strong> (Computer Language Benchmarks Game, TechEmpower, estudos de eficiência energética Pereira et al., relatórios da Discord, Cloudflare e Tauri). Logo abaixo, na seção{' '}
            <a href="#benchmarks" className="text-[#C2410C] dark:text-[#FB923C] font-semibold hover:underline">
              Arena de Benchmarks Reais
            </a>
            , você também pode executar código Rust real ao vivo nos canais Stable, Beta e Nightly.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'cpu-race', label: '1. Corrida de Velocidade (CPU)', icon: Flash },
              { id: 'ram', label: '2. Consumo de RAM', icon: Ram2 },
              { id: 'p99-gc', label: '3. Latência p99 & Pausas de GC', icon: Activity },
              { id: 'cold-desktop', label: '4. Cold Start & App Desktop', icon: Cpu },
              { id: 'when-to-use', label: '5. Quando Usar (ou Não)', icon: ShieldTick },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'text-white'
                    : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/50'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="speed-lab-active-tab"
                    transition={RUST_SPRING}
                    className="absolute inset-0 rounded-xl bg-[#EA580C] shadow-sm shadow-[#EA580C]/25"
                  />
                )}
                <Icon size={15} variant={active ? 'Bold' : 'Linear'} className="relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Main Interactive Stage */}
        <div className="rounded-3xl liquid-glass p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {/* TAB 1: LIVE CPU RACE */}
            {activeTab === 'cpu-race' && (
              <motion.div
                key="tab-cpu-race"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={RUST_SPRING}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-zinc-950 dark:text-white">
                      Corrida Visual: Processando 10 milhões de operações
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {isBeginner
                        ? 'Aperte "Disparar Corrida" e veja Rust e C++ cruzarem a linha de chegada enquanto outras linguagens ainda estão no caminho.'
                        : 'Fator relativo de tempo CPU-bound (1.0× = mais rápido) e eficiência energética relativa em carga computacional intensa.'}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={startRace}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold shadow-md shadow-[#EA580C]/25 whitespace-nowrap shrink-0"
                  >
                    {isRacing ? <Refresh size={15} className="animate-spin" /> : <Play size={15} variant="Bold" />}
                    <span>{isRacing ? 'Correndo...' : 'Disparar Corrida ao Vivo'}</span>
                  </motion.button>
                </div>

                <div className="space-y-3" key={raceRunId}>
                  {LANGUAGE_PERF_PROFILES.map((lang) => {
                    const progressPct = Math.min(100, (raceElapsedMs / lang.raceDurationMs) * 100);
                    const finished = progressPct >= 100;

                    return (
                      <div
                        key={lang.id}
                        className={`p-3 sm:p-3.5 rounded-2xl border transition-colors ${
                          lang.highlight
                            ? 'bg-[#EA580C]/[0.08] dark:bg-[#EA580C]/[0.12] border-[#EA580C]/45'
                            : 'bg-white/60 dark:bg-white/[0.025] border-zinc-200/80 dark:border-white/[0.08]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                              {lang.name}
                            </span>
                            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                              {lang.engine}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-xs">
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold tabular-nums ${
                                lang.highlight
                                  ? 'bg-[#EA580C] text-white'
                                  : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                              }`}
                            >
                              {lang.cpuFactor.toFixed(1)}× ({lang.cpuBatchMs} ms)
                            </span>
                            <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                              Energia: {lang.energyFactor}×
                            </span>
                            {finished && (
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                                ✓ Chegou
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Animated Track */}
                        <div className="h-3 rounded-full bg-zinc-200/90 dark:bg-zinc-800/90 overflow-hidden">
                          <div
                            style={{ width: `${progressPct}%` }}
                            className={`h-full rounded-full transition-[width] duration-75 ${
                              lang.highlight
                                ? 'bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FB923C]'
                                : lang.id === 'cpp'
                                ? 'bg-indigo-500'
                                : lang.id === 'python'
                                ? 'bg-blue-500/80'
                                : 'bg-zinc-500 dark:bg-zinc-400'
                            }`}
                          />
                        </div>

                        <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
                          <InlineCodeText
                            text={isBeginner ? lang.beginnerSummary : lang.advancedSummary}
                          />
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* TAB 2: RAM CONSUMPTION */}
            {activeTab === 'ram' && (
              <motion.div
                key="tab-ram"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={RUST_SPRING}
                className="space-y-5"
              >
                <div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-zinc-950 dark:text-white">
                    Consumo típico de Memória RAM (API Web sob carga)
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-0.5">
                    {isBeginner
                      ? 'Quanto menor a barra, menos memória o servidor consome — permitindo rodar 10× a 20× mais sistemas na mesma máquina.'
                      : 'Sem JVM, sem interpretador e sem headroom de 2×–4× exigido por coletores geracionais: um serviço Axum/Actix típico opera em ~15 MB de RSS.'}
                  </p>
                </div>

                <div className="space-y-3">
                  {[...LANGUAGE_PERF_PROFILES]
                    .sort((a, b) => a.ramMb - b.ramMb)
                    .map((lang) => {
                      const pct = Math.max(5, Math.round((lang.ramMb / maxRam) * 100));
                      return (
                        <div key={lang.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-display font-bold ${
                                  lang.highlight
                                    ? 'text-[#C2410C] dark:text-[#FB923C]'
                                    : 'text-zinc-900 dark:text-zinc-100'
                                }`}
                              >
                                {lang.name}
                              </span>
                              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                                {lang.gcModel}
                              </span>
                            </div>
                            <span className="font-mono font-bold tabular-nums text-zinc-950 dark:text-white">
                              ~{lang.ramMb} MB
                            </span>
                          </div>
                          <div className="h-3.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: pct / 100 }}
                              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                              style={{ transformOrigin: '0% 50%' }}
                              className={`h-full w-full rounded-full ${
                                lang.highlight
                                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                                  : lang.ramMb >= 200
                                  ? 'bg-red-500/80'
                                  : 'bg-zinc-500 dark:bg-zinc-400'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </motion.div>
            )}

            {/* TAB 3: P99 LATENCY & GC SPIKES */}
            {activeTab === 'p99-gc' && (
              <motion.div
                key="tab-p99-gc"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={RUST_SPRING}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-zinc-950 dark:text-white">
                      Latência p99 ao longo do tempo: Rust Estável vs Picos de Garbage Collector
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {isBeginner
                        ? 'Clique em qualquer ponto vermelho do gráfico para entender por que apps com coletor de lixo dão aquelas travadinhas periódicas (como acontecia no Discord!).'
                        : 'Em sistemas com grandes estruturas residentes em memória, ciclos de marcação/compactação criam spikes severos de tail-latency (p99), enquanto Rust mantém linha reta previsível.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span className="w-3 h-1 rounded-full bg-emerald-500" />
                      Rust (~1.8ms)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-semibold">
                      <span className="w-3 h-1 rounded-full bg-red-500" />
                      Linguagem com GC (picos &gt;100ms)
                    </span>
                  </div>
                </div>

                {/* Responsive SVG Telemetry Graph */}
                <div className="rounded-2xl bg-[#111318] border border-zinc-800 p-3 sm:p-4 overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className="w-full min-w-[540px] h-auto"
                    role="img"
                    aria-label="Gráfico comparativo de latência p99 entre Rust e linguagens com Garbage Collector"
                  >
                    {/* Horizontal grid lines */}
                    {[0, 30, 60, 90, 120].map((ms) => {
                      const y = yForMs(ms);
                      return (
                        <g key={ms}>
                          <line
                            x1={padL}
                            y1={y}
                            x2={svgW - padR}
                            y2={y}
                            stroke="rgba(255,255,255,0.08)"
                            strokeDasharray="3 4"
                          />
                          <text
                            x={padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="#71717A"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {ms}ms
                          </text>
                        </g>
                      );
                    })}

                    {/* GC Spike Line */}
                    <motion.path
                      d={gcPath}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />

                    {/* Rust Flat Line */}
                    <motion.path
                      d={rustPath}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    />

                    {/* Interactive Points */}
                    {P99_LATENCY_SERIES.map((pt, idx) => {
                      const cx = xForIndex(idx);
                      const cyGc = yForMs(pt.gcLangMs);
                      const cyRust = yForMs(pt.rustMs);
                      const isSpike = pt.gcLangMs >= 45;
                      const isSelected = pt.tick === selectedTick;
                      return (
                        <g
                          key={pt.tick}
                          onClick={() => setSelectedTick(pt.tick)}
                          className="cursor-pointer"
                        >
                          {isSelected && (
                            <line
                              x1={cx}
                              y1={padT}
                              x2={cx}
                              y2={svgH - padB}
                              stroke="rgba(234,88,12,0.55)"
                              strokeWidth="1.5"
                            />
                          )}
                          <circle
                            cx={cx}
                            cy={cyGc}
                            r={isSelected ? 6 : isSpike ? 4.5 : 2.5}
                            fill={isSpike ? '#EF4444' : '#FCA5A5'}
                            stroke={isSelected ? '#FFFFFF' : 'none'}
                            strokeWidth="2"
                          />
                          <circle
                            cx={cx}
                            cy={cyRust}
                            r={isSelected ? 5 : 2.5}
                            fill="#10B981"
                            stroke={isSelected ? '#FFFFFF' : 'none'}
                            strokeWidth="1.5"
                          />
                          {idx % 4 === 0 && (
                            <text
                              x={cx}
                              y={svgH - 8}
                              textAnchor="middle"
                              fill="#71717A"
                              fontSize="10"
                              fontFamily="monospace"
                            >
                              {pt.label}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Selected Telemetry Tick Inspector */}
                <div className="p-4 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-[#C2410C] dark:text-[#FB923C] font-semibold">
                      Instante {selectedPoint.label} · Clique nos pontos do gráfico para inspecionar
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200">
                      {selectedPoint.eventNote
                        ? selectedPoint.eventNote
                        : 'Operação normal entre ciclos de coleta de lixo.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs shrink-0">
                    <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                      Rust: <strong>{selectedPoint.rustMs.toFixed(1)} ms</strong>
                    </div>
                    <div className="px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300">
                      Com GC: <strong>{selectedPoint.gcLangMs.toFixed(1)} ms</strong>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: COLD START & DESKTOP APPS */}
            {activeTab === 'cold-desktop' && (
              <motion.div
                key="tab-cold-desktop"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={RUST_SPRING}
                className="grid grid-cols-1 lg:grid-cols-2 gap-6"
              >
                {/* Serverless & CLI Cold Start */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                      Tempo de Arranque (Cold Start em Nuvem &amp; CLI)
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {isBeginner
                        ? 'Quanto tempo o programa leva para "acordar do zero" e começar a responder.'
                        : 'Executáveis AOT nativos iniciam sem classloader nem JIT warm-up — essenciais em AWS Lambda e ferramentas de terminal.'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {[...LANGUAGE_PERF_PROFILES]
                      .sort((a, b) => a.coldStartMs - b.coldStartMs)
                      .map((lang) => {
                        const pct = Math.max(4, Math.round((lang.coldStartMs / maxColdStart) * 100));
                        return (
                          <div key={lang.id} className="space-y-1">
                            <div className="flex justify-between text-xs font-mono">
                              <span
                                className={
                                  lang.highlight
                                    ? 'font-bold text-[#C2410C] dark:text-[#FB923C]'
                                    : 'text-zinc-700 dark:text-zinc-300'
                                }
                              >
                                {lang.name}
                              </span>
                              <span className="font-bold tabular-nums text-zinc-950 dark:text-white">
                                ~{lang.coldStartMs} ms
                              </span>
                            </div>
                            <div className="h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: pct / 100 }}
                                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                                style={{ transformOrigin: '0% 50%' }}
                                className={`h-full w-full rounded-full ${
                                  lang.highlight ? 'bg-[#EA580C]' : 'bg-zinc-500 dark:bg-zinc-400'
                                }`}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Desktop Apps: Tauri (Rust) vs Electron */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                      Apps Desktop: Tauri (Rust) vs Electron (JS)
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {isBeginner
                        ? 'Por que alguns apps de computador pesam 140 MB e comem RAM enquanto equivalentes em Rust pesam ~6 MB.'
                        : 'Comparativo típico de instalador, RSS ocioso e startup entre arquitetura WebView nativa + Rust vs bundle Chromium + Node.js.'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {TAURI_VS_ELECTRON_METRICS.map((m) => (
                      <div
                        key={m.label}
                        className="p-3.5 rounded-2xl bg-white/60 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/10 space-y-2"
                      >
                        <div className="text-xs font-bold text-zinc-950 dark:text-white">
                          {m.label}
                        </div>
                        <div className="space-y-1.5 text-[11px] font-mono">
                          <div className="flex items-center gap-2">
                            <span className="w-24 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                              Tauri (Rust)
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                              <div
                                style={{ width: `${m.tauriPct}%` }}
                                className="h-full rounded-full bg-emerald-500"
                              />
                            </div>
                            <span className="w-16 text-right font-bold text-zinc-950 dark:text-white shrink-0">
                              {m.tauriValue}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-24 text-zinc-500 dark:text-zinc-400 shrink-0">
                              Electron
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                              <div
                                style={{ width: `${m.electronPct}%` }}
                                className="h-full rounded-full bg-zinc-500"
                              />
                            </div>
                            <span className="w-16 text-right text-zinc-700 dark:text-zinc-300 shrink-0">
                              {m.electronValue}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {m.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 5: HONEST MATRIX — WHEN TO USE VS WHEN NOT TO USE RUST */}
            {activeTab === 'when-to-use' && (
              <motion.div
                key="tab-when-to-use"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={RUST_SPRING}
                className="grid grid-cols-1 lg:grid-cols-2 gap-5"
              >
                {/* Use Rust */}
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/30 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <ShieldTick size={20} variant="Bold" className="text-emerald-500" />
                    <h3 className="font-display font-bold text-base sm:text-lg text-zinc-950 dark:text-white">
                      Quando Rust é a melhor escolha
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {WHEN_TO_USE_RUST.map((rule) => (
                      <div
                        key={rule.title}
                        className="p-3.5 rounded-xl bg-white/80 dark:bg-zinc-950/60 border border-emerald-500/20 space-y-1.5"
                      >
                        <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-zinc-950 dark:text-white">
                          <TickCircle size={15} variant="Bold" className="text-emerald-500 shrink-0 mt-0.5" />
                          <span>{rule.title}</span>
                        </div>
                        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {isBeginner ? rule.beginnerReason : rule.advancedReason}
                        </p>
                        <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                          Exemplos: {rule.examples}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Don't force Rust */}
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/[0.06] border border-amber-500/30 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <Warning2 size={20} variant="Bold" className="text-amber-500" />
                    <h3 className="font-display font-bold text-base sm:text-lg text-zinc-950 dark:text-white">
                      Quando outra linguagem faz mais sentido (visão honesta)
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {WHEN_NOT_TO_USE_RUST.map((rule) => (
                      <div
                        key={rule.title}
                        className="p-3.5 rounded-xl bg-white/80 dark:bg-zinc-950/60 border border-amber-500/20 space-y-1.5"
                      >
                        <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-zinc-950 dark:text-white">
                          <Warning2 size={15} variant="Bold" className="text-amber-500 shrink-0 mt-0.5" />
                          <span>{rule.title}</span>
                        </div>
                        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {isBeginner ? rule.beginnerReason : rule.advancedReason}
                        </p>
                        <div className="text-[11px] font-mono text-amber-800 dark:text-amber-300">
                          Cenários: {rule.examples}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Real-World Practical Impact Translator */}
        <SpotlightCard hoverLift={false} className="rounded-3xl liquid-glass p-4 sm:p-6">
          <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-zinc-950 dark:text-white">
                Traduzindo números técnicos para o mundo real
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                Escolha um cenário prático para ver o impacto concreto no bolso, no computador e na experiência do usuário.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRACTICAL_IMPACT_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    sc.id === activeScenario.id
                      ? 'bg-[#EA580C] text-white'
                      : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/50'
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeScenario.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={RUST_SPRING}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                <div className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  COM RUST · {activeScenario.subtitle}
                </div>
                <div className="font-display font-bold text-sm sm:text-base text-zinc-950 dark:text-white">
                  {activeScenario.rustOutcome}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                <div className="text-[11px] font-mono font-semibold text-zinc-500 dark:text-zinc-400">
                  PILHA TRADICIONAL COMPARADA
                </div>
                <div className="font-display font-bold text-sm sm:text-base text-zinc-800 dark:text-zinc-200">
                  {activeScenario.traditionalOutcome}
                </div>
              </div>

              <div className="md:col-span-2 p-3.5 rounded-xl bg-[#EA580C]/[0.08] border border-[#EA580C]/25 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                <strong className="text-[#C2410C] dark:text-[#FB923C]">
                  {isBeginner ? 'Por que isso importa no dia a dia: ' : 'Impacto de arquitetura: '}
                </strong>
                {isBeginner ? activeScenario.beginnerInsight : activeScenario.advancedInsight}
              </div>
            </motion.div>
          </AnimatePresence>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
