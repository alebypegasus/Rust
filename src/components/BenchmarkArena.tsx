import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Chart21,
  Play,
  Refresh,
  InfoCircle,
  Cpu,
  Timer1,
  CloseCircle,
  Driver,
} from 'iconsax-react';
import { BENCHMARK_SUITES } from '../data/rustLabsData';
import type { BenchmarkStats } from '../utils/battleScoring';

interface ToolchainChannelMeta {
  rustc?: { version?: string; hash?: string; date?: string };
  rustfmt?: { version?: string };
  clippy?: { version?: string };
  miri?: { version?: string };
}

interface BenchmarkChannelResult {
  channel: 'stable' | 'beta' | 'nightly';
  mode: 'debug' | 'release';
  success: boolean;
  error?: string;
  rustcVersion?: string;
  rustcDate?: string;
  os?: string;
  arch?: string;
  compileAndRunMs: number;
  samplesNs?: number[];
  stats?: BenchmarkStats;
  ranAt?: string;
}

interface BenchmarkRunRecord {
  id: string;
  suiteId: string;
  suiteName: string;
  mode: 'debug' | 'release';
  operationsPerSample: number;
  results: BenchmarkChannelResult[];
  timestamp: string;
}

function formatNs(ns: number): string {
  if (ns >= 1_000_000) return `${(ns / 1_000_000).toFixed(2)} ms`;
  if (ns >= 1_000) return `${(ns / 1_000).toFixed(2)} µs`;
  return `${ns} ns`;
}

export function BenchmarkArena() {
  const [versions, setVersions] = useState<Record<string, ToolchainChannelMeta> | null>(null);
  const [versionsError, setVersionsError] = useState('');

  const [selectedSuiteId, setSelectedSuiteId] = useState(BENCHMARK_SUITES[0].id);
  const [selectedChannels, setSelectedChannels] = useState<('stable' | 'beta' | 'nightly')[]>([
    'stable',
    'nightly',
  ]);
  const [buildMode, setBuildMode] = useState<'release' | 'debug'>('release');
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState('');
  const [currentRun, setCurrentRun] = useState<BenchmarkRunRecord | null>(null);
  const [history, setHistory] = useState<BenchmarkRunRecord[]>([]);

  const loadVersions = () => {
    setVersionsError('');
    fetch('/api/rust/versions')
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.versions) {
          setVersions(d.versions);
        } else {
          setVersionsError(d.error || 'Indisponível no momento');
        }
      })
      .catch(() => setVersionsError('Falha ao consultar versões oficiais.'));
  };

  useEffect(() => {
    loadVersions();
  }, []);

  const toggleChannel = (ch: 'stable' | 'beta' | 'nightly') => {
    setSelectedChannels((prev) => {
      if (prev.includes(ch)) {
        return prev.length > 1 ? prev.filter((c) => c !== ch) : prev;
      }
      return [...prev, ch];
    });
  };

  const selectedSuite = BENCHMARK_SUITES.find((s) => s.id === selectedSuiteId) ?? BENCHMARK_SUITES[0];

  const handleRunBenchmark = async () => {
    setRunning(true);
    setRunError('');
    try {
      const resp = await fetch('/api/rust/benchmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          suiteId: selectedSuite.id,
          channels: selectedChannels,
          mode: buildMode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        setRunError(data.error || 'Não foi possível concluir o benchmark.');
      } else {
        const record: BenchmarkRunRecord = {
          id: `${Date.now()}`,
          suiteId: data.suiteId,
          suiteName: data.suiteName,
          mode: buildMode,
          operationsPerSample: data.operationsPerSample,
          results: data.results,
          timestamp: new Date().toLocaleTimeString('pt-BR'),
        };
        setCurrentRun(record);
        setHistory((prev) => [record, ...prev].slice(0, 8));
      }
    } catch {
      setRunError('Erro de conexão ao executar benchmark remoto.');
    } finally {
      setRunning(false);
    }
  };

  const validResults = (currentRun?.results ?? []).filter((r) => r.success && r.stats);
  const maxMedianNs = Math.max(...validResults.map((r) => r.stats?.medianNs ?? 0), 1);
  const maxCompileMs = Math.max(...validResults.map((r) => r.compileAndRunMs), 1);

  return (
    <section
      id="benchmark"
      className="py-20 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Laboratório Empírico de Performance
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              RUST BENCHMARK ARENA
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-3xl">
              Compare canais oficiais (Stable, Beta e Nightly) e perfis (Release vs Debug) executando código real com aquecimento, múltiplas amostras via <code>std::time::Instant</code> e separação rigorosa entre tempo de compilação e execução.
            </p>
          </div>

          <button
            type="button"
            onClick={loadVersions}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl liquid-surface text-xs font-medium text-zinc-700 dark:text-zinc-200 self-start lg:self-auto"
          >
            <Refresh size={14} />
            <span>Atualizar toolchains oficiais</span>
          </button>
        </div>

        {/* Live Official Toolchain Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {(['stable', 'beta', 'nightly'] as const).map((ch) => {
            const info = versions?.[ch];
            const active = selectedChannels.includes(ch);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => toggleChannel(ch)}
                aria-pressed={active}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  active
                    ? 'liquid-glass ring-1 ring-[#EA580C]/60'
                    : 'liquid-surface opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-[#C2410C] dark:text-[#FB923C]">
                    Rust {ch}
                  </span>
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    {active ? 'Selecionado' : 'Incluir'}
                  </span>
                </div>
                <div className="font-mono text-base font-bold text-zinc-950 dark:text-white mt-1.5 tabular-nums">
                  {info?.rustc?.version
                    ? `rustc ${info.rustc.version}`
                    : versionsError
                    ? 'Consulta indisponível'
                    : 'Carregando...'}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono tabular-nums">
                  {info?.rustc?.date
                    ? `Build ${info.rustc.date} · ${info.rustc.hash?.slice(0, 7)}`
                    : 'Fonte oficial: play.rust-lang.org/meta/versions'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Controls: 12 Suites + Profile + Execute */}
        <div className="liquid-glass rounded-2xl p-5 mb-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 mr-1">
                Perfil:
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl liquid-surface">
                {(['release', 'debug'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBuildMode(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                      buildMode === m
                        ? 'bg-[#EA580C] text-white'
                        : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                · Canais não são versões históricas equivalentes; representam estágios paralelos da toolchain.
              </span>
            </div>

            <button
              type="button"
              onClick={handleRunBenchmark}
              disabled={running}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <Play size={16} variant="Bold" />
              <span>{running ? 'Compilando e medindo...' : 'Executar Benchmark Real'}</span>
            </button>
          </div>

          {/* 12 Test Suites */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {BENCHMARK_SUITES.map((suite) => {
              const active = suite.id === selectedSuiteId;
              return (
                <button
                  key={suite.id}
                  type="button"
                  onClick={() => setSelectedSuiteId(suite.id)}
                  className={`text-left p-3 rounded-xl border transition-colors ${
                    active
                      ? 'border-[#EA580C] bg-[#EA580C]/10 text-zinc-950 dark:text-white'
                      : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40'
                  }`}
                >
                  <div className="text-xs font-semibold line-clamp-1">{suite.name}</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                    {suite.category}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Methodology & Selected Suite Info */}
          <div className="p-4 rounded-xl bg-zinc-100/75 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-300">
            <div className="flex items-start gap-2.5">
              <InfoCircle size={16} className="text-[#EA580C] shrink-0 mt-0.5" />
              <div>
                <strong className="text-zinc-900 dark:text-zinc-100">{selectedSuite.name}:</strong>{' '}
                {selectedSuite.description}{' '}
                <span className="text-zinc-500 dark:text-zinc-400">
                  Metodologia inspirada no Criterion.rs: aquecimento prévio, <code>std::hint::black_box</code> contra eliminação de código morto, mediana e dispersão interquartil (IQR) sobre múltiplas iterações.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {runError && (
          <div className="mb-6 p-4 rounded-2xl border border-red-500/40 bg-red-500/10 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <CloseCircle size={16} variant="Bold" />
            <span>{runError}</span>
          </div>
        )}

        {/* Real Benchmark Results Visualization */}
        {currentRun ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bar Chart: Execution Median vs Compile+Run Wall Latency */}
              <div className="lg:col-span-6 min-w-0 liquid-glass rounded-2xl p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Chart21 size={18} className="text-[#EA580C]" />
                    <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                      Execução Interna (Mediana) vs Compilação + Sandbox
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-zinc-500">{currentRun.mode}</span>
                </div>

                <div className="space-y-4">
                  {validResults.map((res) => {
                    const medianPct = Math.max(
                      8,
                      Math.round(((res.stats?.medianNs ?? 0) / maxMedianNs) * 100)
                    );
                    const compilePct = Math.max(
                      8,
                      Math.round((res.compileAndRunMs / maxCompileMs) * 100)
                    );
                    return (
                      <div key={res.channel} className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100">
                            {res.channel} ({res.rustcVersion})
                          </span>
                          <span className="text-[#C2410C] dark:text-[#FB923C] tabular-nums">
                            Mediana: {formatNs(res.stats?.medianNs ?? 0)}
                          </span>
                        </div>
                        <div className="h-3 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: medianPct / 100 }}
                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                            style={{ transformOrigin: '0% 50%' }}
                            className="h-full w-full rounded-full bg-[#EA580C]"
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          <span>Tempo total compilação + rede + execução</span>
                          <span className="tabular-nums">{res.compileAndRunMs} ms</span>
                        </div>
                        <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: compilePct / 100 }}
                            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                            style={{ transformOrigin: '0% 50%' }}
                            className="h-full w-full rounded-full bg-zinc-500 dark:bg-zinc-400"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Line Chart of Raw Iteration Samples */}
              <div className="lg:col-span-6 min-w-0 liquid-glass rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Activity size={18} className="text-[#EA580C]" />
                    <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                      Estabilidade por Repetição (Amostras reais em ns)
                    </h3>
                  </div>
                  <span className="text-xs text-zinc-500 font-mono">
                    {validResults[0]?.os}/{validResults[0]?.arch}
                  </span>
                </div>

                {validResults.length > 0 && (
                  <div className="w-full overflow-x-auto">
                    <svg viewBox="0 0 480 180" className="w-full h-44" role="img" aria-label="Gráfico de linha das amostras de execução">
                      <line x1="36" y1="20" x2="36" y2="150" stroke="currentColor" className="text-zinc-300 dark:text-zinc-700" />
                      <line x1="36" y1="150" x2="460" y2="150" stroke="currentColor" className="text-zinc-300 dark:text-zinc-700" />
                      {(() => {
                        const allNums = validResults.flatMap((r) => r.samplesNs ?? []);
                        const maxVal = Math.max(...allNums, 1);
                        const colors = ['#EA580C', '#0EA5E9', '#10B981'];
                        return validResults.map((res, rIdx) => {
                          const samples = res.samplesNs ?? [];
                          if (samples.length === 0) return null;
                          const pts = samples
                            .map((val, idx) => {
                              const x = 48 + (idx / Math.max(samples.length - 1, 1)) * 395;
                              const y = 142 - (val / maxVal) * 112;
                              return `${x},${y}`;
                            })
                            .join(' ');
                          return (
                            <g key={res.channel}>
                              <polyline
                                fill="none"
                                stroke={colors[rIdx % colors.length]}
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={pts}
                              />
                              {samples.map((val, idx) => {
                                const x = 48 + (idx / Math.max(samples.length - 1, 1)) * 395;
                                const y = 142 - (val / maxVal) * 112;
                                return (
                                  <circle
                                    key={idx}
                                    cx={x}
                                    cy={y}
                                    r="3.5"
                                    fill={colors[rIdx % colors.length]}
                                  />
                                );
                              })}
                            </g>
                          );
                        });
                      })()}
                    </svg>
                    <div className="flex flex-wrap gap-4 text-xs font-mono mt-2">
                      {validResults.map((res, idx) => {
                        const dotColors = ['bg-[#EA580C]', 'bg-sky-500', 'bg-emerald-500'];
                        return (
                          <span key={res.channel} className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                            <span className={`w-2.5 h-2.5 rounded-full ${dotColors[idx % 3]}`} />
                            {res.channel}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Side-by-Side Comparison Table */}
            <div className="liquid-surface rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-300">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Canal / Versão</th>
                      <th className="py-3 px-4 font-semibold">Ambiente</th>
                      <th className="py-3 px-4 font-semibold">Mediana</th>
                      <th className="py-3 px-4 font-semibold">Mín / Máx</th>
                      <th className="py-3 px-4 font-semibold">Dispersão (IQR)</th>
                      <th className="py-3 px-4 font-semibold">Ops / seg</th>
                      <th className="py-3 px-4 font-semibold">Compilação + Sandbox</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800 font-mono tabular-nums">
                    {currentRun.results.map((r) => (
                      <tr key={r.channel} className="text-zinc-800 dark:text-zinc-200">
                        <td className="py-3 px-4 font-semibold">
                          {r.channel} · {r.rustcVersion || '-'}
                        </td>
                        <td className="py-3 px-4 text-zinc-500 dark:text-zinc-400">
                          {r.os || 'linux'} / {r.arch || 'x86_64'}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#C2410C] dark:text-[#FB923C]">
                          {r.stats ? formatNs(r.stats.medianNs) : 'Erro'}
                        </td>
                        <td className="py-3 px-4">
                          {r.stats ? `${formatNs(r.stats.minNs)} / ${formatNs(r.stats.maxNs)}` : '-'}
                        </td>
                        <td className="py-3 px-4">{r.stats ? formatNs(r.stats.iqrNs) : '-'}</td>
                        <td className="py-3 px-4">
                          {r.stats ? r.stats.opsPerSec.toLocaleString('pt-BR') : '-'}
                        </td>
                        <td className="py-3 px-4">{r.compileAndRunMs} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="liquid-surface rounded-2xl p-10 text-center space-y-2">
            <Cpu size={28} className="mx-auto text-[#EA580C]" />
            <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Pronto para medir performance real
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
              Nenhum resultado simulado é exibido antecipadamente. Selecione os canais, escolha o perfil <code>release</code> ou <code>debug</code> e execute o benchmark real acima.
            </p>
          </div>
        )}

        {/* Session Benchmark History */}
        {history.length > 0 && (
          <div className="mt-6 liquid-surface rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              <Driver size={16} className="text-[#EA580C]" />
              <span>Histórico de execuções nesta sessão</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {history.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setCurrentRun(rec)}
                  className="text-left p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-[#EA580C]/50 transition-colors"
                >
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {rec.suiteName}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 mt-1 flex items-center gap-1.5">
                    <Timer1 size={12} />
                    <span>{rec.timestamp}</span>
                    <span>·</span>
                    <span>{rec.mode}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
