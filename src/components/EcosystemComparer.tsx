import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Layer,
  Chart21,
  Cpu,
  People,
  Setting2,
  Flash,
  TickCircle,
  CloseCircle,
  ArrowSwapVertical,
} from 'iconsax-react';
import { ECOSYSTEM_CATEGORIES, type EcosystemItem } from '../data/rustLabsData';
import { computeRadarPolygonPoints } from '../utils/battleScoring';

type MetricKey = keyof EcosystemItem['metrics'];
type SortField = 'default' | MetricKey;

const METRIC_AXES: { key: MetricKey; shortLabel: string; label: string }[] = [
  { key: 'performance', shortLabel: 'Performance', label: 'Performance' },
  { key: 'maturidade', shortLabel: 'Maturidade', label: 'Maturidade' },
  { key: 'comunidade', shortLabel: 'Comunidade', label: 'Comunidade' },
  { key: 'facilidade', shortLabel: 'Facilidade', label: 'Facilidade de Uso' },
  { key: 'arquitetura', shortLabel: 'Arquitetura', label: 'Arquitetura' },
];

const COMPARE_SERIES_COLORS = [
  { hex: '#EA580C', fill: 'rgba(234, 88, 12, 0.22)', textClass: 'text-[#C2410C] dark:text-[#FB923C]', bgClass: 'bg-[#EA580C]' },
  { hex: '#0EA5E9', fill: 'rgba(14, 165, 233, 0.20)', textClass: 'text-sky-700 dark:text-sky-400', bgClass: 'bg-sky-500' },
  { hex: '#10B981', fill: 'rgba(16, 185, 129, 0.20)', textClass: 'text-emerald-700 dark:text-emerald-400', bgClass: 'bg-emerald-500' },
];

export function EcosystemComparer() {
  const [ecoCatId, setEcoCatId] = useState<string>(ECOSYSTEM_CATEGORIES[0].id);
  const activeCategory = useMemo(
    () => ECOSYSTEM_CATEGORIES.find((c) => c.id === ecoCatId) ?? ECOSYSTEM_CATEGORIES[0],
    [ecoCatId]
  );

  // Store pinned crate names per category so switching categories preserves defaults (first 2 crates)
  const [pinnedByCat, setPinnedByCat] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    for (const cat of ECOSYSTEM_CATEGORIES) {
      initial[cat.id] = cat.items.slice(0, 2).map((item) => item.name);
    }
    return initial;
  });

  const [sortField, setSortField] = useState<SortField>('default');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const activePinnedNames = pinnedByCat[activeCategory.id] ?? activeCategory.items.slice(0, 2).map((i) => i.name);

  const pinnedItems = useMemo(() => {
    const selected = activeCategory.items.filter((item) => activePinnedNames.includes(item.name));
    return selected.length > 0 ? selected : activeCategory.items.slice(0, 2);
  }, [activeCategory, activePinnedNames]);

  const sortedTableItems = useMemo(() => {
    if (sortField === 'default') return activeCategory.items;
    return [...activeCategory.items].sort((a, b) => {
      const diff = a.metrics[sortField] - b.metrics[sortField];
      return sortDesc ? -diff : diff;
    });
  }, [activeCategory, sortField, sortDesc]);

  const handleTogglePin = (name: string) => {
    setPinnedByCat((prev) => {
      const current = prev[activeCategory.id] ?? activeCategory.items.slice(0, 2).map((i) => i.name);
      const exists = current.includes(name);
      if (exists) {
        if (current.length <= 1) return prev; // Keep at least 1 crate plotted
        return { ...prev, [activeCategory.id]: current.filter((n) => n !== name) };
      }
      const next = current.length >= 3 ? [...current.slice(1), name] : [...current, name];
      return { ...prev, [activeCategory.id]: next };
    });
  };

  const handleSortClick = (field: SortField) => {
    if (field === 'default') {
      setSortField('default');
      setSortDesc(true);
      return;
    }
    if (sortField === field) {
      setSortDesc((d) => !d);
    } else {
      setSortField(field);
      setSortDesc(true);
    }
  };

  // Radar Geometry (340 x 280 viewBox — distinct from Iconsax 24x24)
  const cx = 170;
  const cy = 142;
  const maxRadius = 92;
  const guideLevels = [20, 40, 60, 80, 100];

  return (
    <section
      id="ecossistema"
      className="py-20 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Comparador Arquitetural Interativo
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Comparativo do Ecossistema Rust
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-3xl">
              Compare bibliotecas e frameworks Rust lado a lado em arquitetura, performance, maturidade, comunidade, facilidade de uso e casos de aplicação — com gráficos interativos e matriz ordenável.
            </p>
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono shrink-0">
            6 categorias · {ECOSYSTEM_CATEGORIES.reduce((acc, c) => acc + c.items.length, 0)} crates analisadas
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Categorias do ecossistema Rust"
          className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl liquid-surface mb-6 max-w-full"
        >
          {ECOSYSTEM_CATEGORIES.map((cat) => {
            const isActive = ecoCatId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setEcoCatId(cat.id)}
                className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/8'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="eco-cat-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#EA580C]"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Category Summary + Crate Pin Bar */}
        <div className="liquid-surface rounded-2xl p-4 sm:p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <p className="text-sm text-zinc-700 dark:text-zinc-300 max-w-3xl">
            {activeCategory.summary}
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-1">
              Comparar nos gráficos (1–3):
            </span>
            {activeCategory.items.map((item) => {
              const pinIndex = pinnedItems.findIndex((p) => p.name === item.name);
              const isPinned = pinIndex >= 0;
              const colorInfo = isPinned ? COMPARE_SERIES_COLORS[pinIndex % COMPARE_SERIES_COLORS.length] : null;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleTogglePin(item.name)}
                  aria-pressed={isPinned}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
                    isPinned
                      ? 'border-zinc-900/20 dark:border-white/25 bg-white/80 dark:bg-zinc-900/90 text-zinc-950 dark:text-white shadow-xs'
                      : 'border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-[#EA580C]/50'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${colorInfo ? colorInfo.bgClass : 'bg-zinc-400/50'}`}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Charts Grid: Radar (5 axes) + Grouped Horizontal Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Left: 5-Axis SVG Radar Chart */}
          <div className="lg:col-span-5 min-w-0 liquid-glass rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <Chart21 size={18} className="text-[#EA580C]" variant="Bold" />
                  <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                    Radar Técnico ({activeCategory.label})
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  Escala 0–100
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Sobreposição visual das {pinnedItems.length} tecnologia(s) selecionada(s).
              </p>
            </div>

            <div className="my-3 flex justify-center">
              <svg
                viewBox="0 0 340 280"
                className="w-full max-w-[340px] h-auto overflow-visible"
                role="img"
                aria-label={`Gráfico radar comparando ${pinnedItems.map((i) => i.name).join(', ')}`}
              >
                {/* Concentric guide polygons */}
                {guideLevels.map((lvl) => (
                  <polygon
                    key={lvl}
                    points={computeRadarPolygonPoints(
                      METRIC_AXES.map(() => lvl),
                      cx,
                      cy,
                      maxRadius
                    )}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={lvl === 100 ? 1.2 : 0.8}
                    className="text-zinc-300 dark:text-zinc-700"
                    strokeDasharray={lvl === 100 ? undefined : '2 3'}
                  />
                ))}

                {/* Axis spokes + outer labels */}
                {METRIC_AXES.map((axis, idx) => {
                  const angle = (Math.PI * 2 * idx) / METRIC_AXES.length - Math.PI / 2;
                  const x2 = cx + Math.cos(angle) * maxRadius;
                  const y2 = cy + Math.sin(angle) * maxRadius;
                  const lx = cx + Math.cos(angle) * (maxRadius + 22);
                  const ly = cy + Math.sin(angle) * (maxRadius + 22);
                  const anchor =
                    Math.abs(Math.cos(angle)) < 0.2
                      ? 'middle'
                      : Math.cos(angle) > 0
                      ? 'start'
                      : 'end';

                  return (
                    <g key={axis.key}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={x2}
                        y2={y2}
                        stroke="currentColor"
                        strokeWidth={0.9}
                        className="text-zinc-300 dark:text-zinc-700"
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor={anchor}
                        dominantBaseline="middle"
                        className="fill-zinc-700 dark:fill-zinc-300 text-[10.5px] font-semibold"
                      >
                        {axis.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {/* Pinned crate polygons */}
                {pinnedItems.map((item, idx) => {
                  const series = COMPARE_SERIES_COLORS[idx % COMPARE_SERIES_COLORS.length];
                  const vals = METRIC_AXES.map((ax) => item.metrics[ax.key]);
                  const points = computeRadarPolygonPoints(vals, cx, cy, maxRadius);
                  return (
                    <g key={item.name}>
                      <polygon
                        points={points}
                        fill={series.fill}
                        stroke={series.hex}
                        strokeWidth={2}
                        strokeLinejoin="round"
                      />
                      {vals.map((v, vIdx) => {
                        const angle = (Math.PI * 2 * vIdx) / METRIC_AXES.length - Math.PI / 2;
                        const px = cx + Math.cos(angle) * maxRadius * (v / 100);
                        const py = cy + Math.sin(angle) * maxRadius * (v / 100);
                        return (
                          <circle
                            key={`${item.name}-${vIdx}`}
                            cx={px}
                            cy={py}
                            r={3.2}
                            fill={series.hex}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-zinc-200/70 dark:border-white/10 text-xs">
              {pinnedItems.map((item, idx) => {
                const series = COMPARE_SERIES_COLORS[idx % COMPARE_SERIES_COLORS.length];
                return (
                  <div key={item.name} className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                    <span className={`w-2.5 h-2.5 rounded-sm ${series.bgClass}`} aria-hidden="true" />
                    <span>{item.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Grouped Bar Comparison Chart across 5 dimensions */}
          <div className="lg:col-span-7 min-w-0 liquid-glass rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layer size={18} className="text-[#EA580C]" variant="Bold" />
                <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                  Comparação Direta por Critério
                </h3>
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Índice qualitativo de engenharia (0–100)
              </span>
            </div>

            <div className="space-y-4">
              {METRIC_AXES.map((axis) => (
                <div key={axis.key} className="space-y-1.5">
                  <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {axis.label}
                  </div>
                  <div className="space-y-1.5">
                    {pinnedItems.map((item, idx) => {
                      const series = COMPARE_SERIES_COLORS[idx % COMPARE_SERIES_COLORS.length];
                      const val = item.metrics[axis.key];
                      return (
                        <div key={`${axis.key}-${item.name}`} className="flex items-center gap-3 text-xs">
                          <span className="w-24 shrink-0 font-medium text-zinc-700 dark:text-zinc-300 truncate">
                            {item.name}
                          </span>
                          <div className="flex-1 h-2.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: val / 100 }}
                              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                              style={{ transformOrigin: '0% 50%' }}
                              className={`h-full w-full rounded-full ${series.bgClass}`}
                            />
                          </div>
                          <span className="w-10 text-right font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums shrink-0">
                            {val}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-200/70 dark:border-white/10 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Nota didática: esta matriz reflete trade-offs arquiteturais típicos de produção em Rust (não substitui profiling da sua carga). Para medições reais de CPU/memória executadas em compilador oficial, use a seção Benchmark Arena abaixo.
            </div>
          </div>
        </div>

        {/* Detailed Architectural Cards (All 6 Dimensions + Strengths/Limitations) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {activeCategory.items.map((item) => {
            const pinIdx = pinnedItems.findIndex((p) => p.name === item.name);
            const isPinned = pinIdx >= 0;
            const series = isPinned ? COMPARE_SERIES_COLORS[pinIdx % COMPARE_SERIES_COLORS.length] : null;

            return (
              <div
                key={item.name}
                className={`liquid-glass rounded-2xl min-w-0 p-6 flex flex-col justify-between gap-4 transition-all ${
                  isPinned ? 'ring-1 ring-[#EA580C]/35' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        {item.kind} · Curva {item.learningCurve}
                      </div>
                      <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mt-0.5 flex items-center gap-2">
                        {series && (
                          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${series.bgClass}`} aria-hidden="true" />
                        )}
                        <span>{item.name}</span>
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePin(item.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                        isPinned
                          ? 'border-[#EA580C] bg-[#EA580C]/10 text-[#C2410C] dark:text-[#FB923C]'
                          : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40'
                      }`}
                    >
                      {isPinned ? 'No Gráfico' : 'Adicionar ao Gráfico'}
                    </button>
                  </div>

                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {item.purpose}
                  </p>

                  {/* 6 explicit comparison dimensions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl liquid-surface space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        <Setting2 size={14} className="text-[#EA580C] shrink-0" />
                        <span>Arquitetura</span>
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {item.architecture}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl liquid-surface space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        <Cpu size={14} className="text-[#EA580C] shrink-0" />
                        <span>Performance</span>
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {item.performanceProfile}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl liquid-surface space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        <Flash size={14} className="text-[#EA580C] shrink-0" />
                        <span>Maturidade & Facilidade</span>
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {item.maturity}. {item.easeOfUse}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl liquid-surface space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        <People size={14} className="text-[#EA580C] shrink-0" />
                        <span>Comunidade & Casos de Uso</span>
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {item.community} Ideal para: {item.useCases}.
                      </p>
                    </div>
                  </div>

                  {/* Strengths & Limitations */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5 flex items-center gap-1.5">
                        <TickCircle size={14} variant="Bold" className="text-emerald-500" />
                        <span>Pontos Fortes</span>
                      </div>
                      <ul className="space-y-1 text-zinc-600 dark:text-zinc-400">
                        {item.strengths.map((s) => (
                          <li key={s}>· {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5 flex items-center gap-1.5">
                        <CloseCircle size={14} variant="Bold" className="text-amber-500" />
                        <span>Pontos de Atenção</span>
                      </div>
                      <ul className="space-y-1 text-zinc-600 dark:text-zinc-400">
                        {item.limitations.map((l) => (
                          <li key={l}>· {l}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sortable Comparison Table */}
        <div className="liquid-surface rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Tabela Comparativa Completa — {activeCategory.label}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1 mr-1">
                <ArrowSwapVertical size={13} />
                <span>Ordenar:</span>
              </span>
              {(
                [
                  ['default', 'Padrão'],
                  ['performance', 'Performance'],
                  ['maturidade', 'Maturidade'],
                  ['comunidade', 'Comunidade'],
                  ['facilidade', 'Facilidade'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSortClick(key)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sortField === key
                      ? 'bg-[#EA580C] text-white'
                      : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/8'
                  }`}
                >
                  {label}
                  {sortField === key && key !== 'default' ? (sortDesc ? ' ↓' : ' ↑') : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-300">
                <tr>
                  <th className="py-3 px-4 font-semibold">Tecnologia</th>
                  <th className="py-3 px-4 font-semibold">Arquitetura</th>
                  <th className="py-3 px-4 font-semibold text-right">Perf.</th>
                  <th className="py-3 px-4 font-semibold text-right">Matur.</th>
                  <th className="py-3 px-4 font-semibold text-right">Comun.</th>
                  <th className="py-3 px-4 font-semibold text-right">Facil.</th>
                  <th className="py-3 px-4 font-semibold">Casos de Uso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                {sortedTableItems.map((item) => (
                  <tr
                    key={item.name}
                    className="text-zinc-800 dark:text-zinc-200 hover:bg-zinc-900/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      {item.name}{' '}
                      <span className="font-normal text-zinc-500 dark:text-zinc-400">
                        ({item.kind})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 max-w-xs">
                      {item.architecture}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {item.metrics.performance}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {item.metrics.maturidade}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {item.metrics.comunidade}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {item.metrics.facilidade}
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                      {item.useCases}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
