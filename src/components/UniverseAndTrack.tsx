import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Book1,
  ArrowDown2,
  ArrowUp2,
  Play,
  SearchNormal1,
  Code1,
  InfoCircle,
  MessageQuestion,
  MagicStar,
  ExportSquare,
  Hierarchy2,
  TickCircle,
} from 'iconsax-react';
import {
  RUST_TIMELINE,
  UNIVERSE_CONCEPTS,
  LEARNING_MODULES,
  type ModuleLevel,
} from '../data/rustCurriculum';
import { useClassroom } from '../context/ClassroomContext';
import { RUST_SPRING, StaggerContainer, StaggerItem } from './MotionReveal';

const LEVELS: ('Todos' | ModuleLevel)[] = [
  'Todos',
  'Iniciante',
  'Intermediário',
  'Avançado',
  'Especialista',
];

export function UniverseAndTrack() {
  const { loadCodeInPlayground } = useClassroom();
  const [expandedConceptId, setExpandedConceptId] = useState<string>(UNIVERSE_CONCEPTS[0].id);
  const [archImgFailed, setArchImgFailed] = useState(false);

  const [levelFilter, setLevelFilter] = useState<'Todos' | ModuleLevel>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [openModuleId, setOpenModuleId] = useState<string>('mod-01');

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEARNING_MODULES.filter((mod) => {
      const matchesLevel = levelFilter === 'Todos' || mod.level === levelFilter;
      const matchesQuery =
        !q ||
        mod.title.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q) ||
        mod.number.includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [levelFilter, searchQuery]);

  return (
    <>
      {/* 3.2 — O UNIVERSO RUST */}
      <section id="sobre" className="py-16 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="rust-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
                Fundamentos e História
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
                O Universo Rust
              </h2>
              <p className="mt-4 text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                Projetada para unir previsibilidade de hardware, segurança formal de memória e ergonomia moderna, Rust redefiniu o desenvolvimento de infraestrutura crítica sem recorrer a coletores de lixo.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-[16/9] bg-zinc-900">
                {!archImgFailed ? (
                  <img
                    src="/src/assets/images/rust_memory_architecture_1794855604785.jpg"
                    alt="Diagrama arquitetural em camadas de silício grafite e barramentos cobre representando organização determinística de memória"
                    referrerPolicy="no-referrer"
                    onError={() => setArchImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-zinc-400">
                    Arquitetura de Memória Determinística
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Evolution Timeline */}
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
            {RUST_TIMELINE.map((item) => (
              <StaggerItem key={item.year} className="h-full">
                <motion.div
                  whileHover={{ y: -5, scale: 1.015 }}
                  transition={RUST_SPRING}
                  className="h-full liquid-surface rounded-2xl p-5 flex flex-col justify-between hover:border-[#EA580C]/45 hover:shadow-lg hover:shadow-[#EA580C]/10 transition-all"
                >
                  <div>
                    <span className="font-mono text-sm font-semibold text-[#C2410C] dark:text-[#FB923C] tabular-nums">
                      {item.year}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100 mt-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* Expandable Conceptual Architecture Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {UNIVERSE_CONCEPTS.map((concept) => {
              const isOpen = expandedConceptId === concept.id;
              return (
                <div
                  key={concept.id}
                  className={`liquid-glass rounded-2xl min-w-0 overflow-hidden transition-all ${
                    isOpen ? 'ring-1 ring-[#EA580C]/45' : ''
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedConceptId(isOpen ? '' : concept.id)}
                    className="w-full text-left p-6 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {concept.subtitle}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white mt-1">
                        {concept.title}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
                        {concept.summary}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-xl bg-zinc-900/5 dark:bg-white/8 flex items-center justify-center shrink-0 text-zinc-700 dark:text-zinc-200">
                      {isOpen ? <ArrowUp2 size={18} /> : <ArrowDown2 size={18} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-2 border-t border-zinc-200/70 dark:border-white/8 space-y-4">
                          <ul className="space-y-2">
                            {concept.details.map((d) => (
                              <li key={d} className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                                <TickCircle size={16} className="text-[#EA580C] shrink-0 mt-0.5" variant="Bold" />
                                <span>{d}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Conceptual Flow Diagram */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {concept.diagramNodes.map((node, idx) => (
                              <React.Fragment key={node}>
                                <span className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200">
                                  {node}
                                </span>
                                {idx < concept.diagramNodes.length - 1 && (
                                  <span aria-hidden="true" className="text-[#EA580C] font-mono text-xs">
                                    →
                                  </span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>

                          <pre className="p-4 rounded-xl bg-[#111318] text-zinc-200 font-mono text-xs overflow-x-auto leading-relaxed">
                            <code>{concept.codeSnippet}</code>
                          </pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3.3 — TRILHA DE APRENDIZADO RUST (26 Módulos Progressivos) */}
      <section id="trilha" className="py-16 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="rust-container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
                Currículo Didático Progressivo
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
                Trilha de Aprendizado Rust
              </h2>
              <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
                26 módulos expansíveis do primeiro programa até FFI, Unsafe Rust e Type-State Pattern, prontos para uso em sala de aula.
              </p>
            </div>

            {/* Search & Level Filter Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 min-w-0 max-w-full">
              <div className="relative min-w-0">
                <SearchNormal1
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar módulo ou tópico..."
                  aria-label="Buscar módulo na trilha"
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl liquid-surface text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-2 focus:outline-[#EA580C]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl liquid-surface max-w-full overflow-x-auto rust-scroll">
                {LEVELS.map((lvl) => {
                  const isActive = levelFilter === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="track-level-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-[#EA580C]"
                        />
                      )}
                      <span className="relative z-10">{lvl}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Accordion List of 26 Modules */}
          <div className="space-y-3">
            {filteredModules.length === 0 ? (
              <div className="liquid-surface rounded-2xl p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Nenhum módulo encontrado para "{searchQuery}". Limpe a busca para visualizar os 26 tópicos.
              </div>
            ) : (
              filteredModules.map((mod) => {
                const isOpen = openModuleId === mod.id;
                return (
                  <div
                    key={mod.id}
                    className={`liquid-surface rounded-2xl overflow-hidden transition-colors ${
                      isOpen ? 'ring-1 ring-[#EA580C]/45' : ''
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenModuleId(isOpen ? '' : mod.id)}
                      className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-zinc-900/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="font-mono text-sm font-bold text-[#C2410C] dark:text-[#FB923C] tabular-nums shrink-0">
                          {mod.number}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                            <span>{mod.level}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{mod.officialLabel}</span>
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-semibold text-zinc-950 dark:text-white">
                            {mod.title}
                          </h3>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
                            {mod.summary}
                          </p>
                        </div>
                      </div>

                      <span className="w-9 h-9 rounded-xl bg-zinc-900/5 dark:bg-white/6 flex items-center justify-center shrink-0 text-zinc-700 dark:text-zinc-300">
                        {isOpen ? <ArrowUp2 size={18} /> : <ArrowDown2 size={18} />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          {/* Deep Explanation + Objectives */}
                          <div className="lg:col-span-6 min-w-0 space-y-5">
                            <div>
                              <h4 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                                <Book1 size={16} className="text-[#EA580C]" />
                                <span>Explicação aprofundada</span>
                              </h4>
                              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                {mod.explanation}
                              </p>
                            </div>

                            <div>
                              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                                Objetivos de aprendizagem
                              </h4>
                              <ul className="space-y-1.5">
                                {mod.objectives.map((obj) => (
                                  <li
                                    key={obj}
                                    className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300"
                                  >
                                    <TickCircle
                                      size={15}
                                      variant="Bold"
                                      className="text-[#EA580C] shrink-0 mt-0.5"
                                    />
                                    <span>{obj}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Conceptual Diagram Note */}
                            <div className="p-4 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800">
                              <div className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] mb-1">
                                <Hierarchy2 size={15} />
                                <span>Fluxo conceitual</span>
                              </div>
                              <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                {mod.diagramNote}
                              </p>
                            </div>
                          </div>

                          {/* Commented Code + Load in Playground */}
                          <div className="lg:col-span-6 min-w-0 flex flex-col justify-between gap-4">
                            <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-[#111318]">
                              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10">
                                <div className="flex items-center gap-2 text-xs font-medium text-zinc-300 min-w-0">
                                  <Code1 size={15} className="text-[#FB923C] shrink-0" />
                                  <span className="truncate">{mod.codeTitle}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => loadCodeInPlayground(mod.code, `${mod.number}. ${mod.title}`)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                                >
                                  <Play size={13} variant="Bold" />
                                  <span>Testar no Playground</span>
                                </button>
                              </div>
                              <pre className="p-4 text-xs font-mono text-zinc-200 overflow-x-auto leading-relaxed">
                                <code>{mod.code}</code>
                              </pre>
                            </div>

                            {/* Comparison Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
                                <h5 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                                  {mod.comparisonLeft.label}
                                </h5>
                                <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                                  {mod.comparisonLeft.points.map((pt) => (
                                    <li key={pt}>· {pt}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
                                <h5 className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] mb-2">
                                  {mod.comparisonRight.label}
                                </h5>
                                <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                                  {mod.comparisonRight.points.map((pt) => (
                                    <li key={pt}>· {pt}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Classroom Exercise, Discussion Question, Trivia, Official Reference */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-zinc-200/70 dark:border-zinc-800">
                          <div className="p-4 rounded-xl bg-zinc-100/60 dark:bg-zinc-900/40">
                            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                              <Code1 size={15} className="text-[#EA580C]" />
                              <span>Exercício sugerido</span>
                            </div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">{mod.exercise}</p>
                          </div>

                          <div className="p-4 rounded-xl bg-zinc-100/60 dark:bg-zinc-900/40">
                            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                              <MessageQuestion size={15} className="text-[#EA580C]" />
                              <span>Pergunta para a turma</span>
                            </div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                              {mod.classQuestion}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-zinc-100/60 dark:bg-zinc-900/40 flex flex-col justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                                <MagicStar size={15} className="text-[#EA580C]" />
                                <span>Curiosidade técnica</span>
                              </div>
                              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">{mod.trivia}</p>
                            </div>
                            <a
                              href={mod.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] hover:underline mt-1"
                            >
                              <InfoCircle size={14} />
                              <span>{mod.officialLabel}</span>
                              <ExportSquare size={12} />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </>
  );
}
