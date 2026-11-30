import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Book1,
  CloseCircle,
  SearchNormal1,
  MagicStar,
  Cpu,
  LampCharge,
} from 'iconsax-react';
import { useClassroom } from '../context/ClassroomContext';
import {
  GLOSSARY_CATEGORIES,
  RUST_GLOSSARY,
  filterGlossaryTerms,
  type GlossaryCategory,
} from '../data/rustGlossary';
import { InlineCodeText } from './InlineCodeText';
import { RUST_SPRING } from './MotionReveal';

export function GlossaryDrawer() {
  const {
    glossaryOpen,
    setGlossaryOpen,
    glossaryQuery,
    setGlossaryQuery,
    audienceLevel,
    setAudienceLevel,
  } = useClassroom();

  const [category, setCategory] = useState<GlossaryCategory | 'Todos'>('Todos');
  const [expandedBothIds, setExpandedBothIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!glossaryOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGlossaryOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [glossaryOpen, setGlossaryOpen]);

  const filteredTerms = useMemo(
    () => filterGlossaryTerms(glossaryQuery, category),
    [glossaryQuery, category]
  );

  const toggleBoth = (id: string) => {
    setExpandedBothIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <AnimatePresence>
      {glossaryOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Glossário Interativo RustLab"
          data-testid="glossary-drawer"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setGlossaryOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={RUST_SPRING}
            className="relative z-10 w-full max-w-2xl h-full bg-[#F6F6F7] dark:bg-[#0D0E12] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 space-y-3 shrink-0 bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[#C2410C] dark:text-[#FB923C] text-xs font-semibold">
                    <Book1 size={16} variant="Bold" />
                    <span>Dicionário Vivo · {RUST_GLOSSARY.length} termos essenciais</span>
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-zinc-950 dark:text-white mt-0.5">
                    Glossário RustLab (Leigos &amp; Engenharia)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setGlossaryOpen(false)}
                  aria-label="Fechar glossário"
                  className="p-1.5 rounded-xl text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-white/10 transition-colors"
                >
                  <CloseCircle size={22} />
                </button>
              </div>

              {/* Audience Level Switch inside Glossary */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-xl bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setAudienceLevel('beginner')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      audienceLevel === 'beginner'
                        ? 'bg-[#EA580C] text-white shadow-xs'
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
                      audienceLevel === 'advanced'
                        ? 'bg-[#EA580C] text-white shadow-xs'
                        : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    <Cpu size={14} variant="Bold" />
                    <span>Avançado (Engenharia)</span>
                  </button>
                </div>

                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {filteredTerms.length} exibidos
                </span>
              </div>

              {/* Search Input */}
              <div className="relative">
                <SearchNormal1
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={glossaryQuery}
                  onChange={(e) => setGlossaryQuery(e.target.value)}
                  placeholder="Buscar termo (ex.: RAM, Garbage Collector, Ownership, p99, LLVM, Tauri)..."
                  aria-label="Pesquisar no glossário"
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-[#EA580C]"
                />
                {glossaryQuery && (
                  <button
                    type="button"
                    onClick={() => setGlossaryQuery('')}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    <CloseCircle size={16} />
                  </button>
                )}
              </div>

              {/* Category Filter Chips (flex-wrap so zero horizontal clipping) */}
              <div className="flex flex-wrap gap-1.5">
                {(['Todos', ...GLOSSARY_CATEGORIES] as const).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-[#EA580C]/15'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Terms List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 rust-scroll">
              {filteredTerms.length === 0 ? (
                <div className="p-8 text-center rounded-2xl liquid-surface space-y-2">
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    Nenhum termo encontrado para &ldquo;{glossaryQuery}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setGlossaryQuery('');
                      setCategory('Todos');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#EA580C] text-white text-xs font-semibold"
                  >
                    Mostrar todos os {RUST_GLOSSARY.length} termos
                  </button>
                </div>
              ) : (
                filteredTerms.map((item) => {
                  const showOtherLayer = Boolean(expandedBothIds[item.id]);
                  const isBeginner = audienceLevel === 'beginner';

                  return (
                    <article
                      key={item.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#13151B] border border-zinc-200/80 dark:border-zinc-800 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-sm sm:text-base text-zinc-950 dark:text-white">
                          {item.term}
                        </h3>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#EA580C]/12 text-[#C2410C] dark:text-[#FB923C]">
                          {item.category}
                        </span>
                      </div>

                      {/* Primary explanation based on selected audienceLevel */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                          {isBeginner ? 'Explicação simples (sem jargão)' : 'Visão técnica (engenharia)'}
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                          <InlineCodeText text={isBeginner ? item.beginnerText : item.advancedText} />
                        </p>
                      </div>

                      {/* Everyday Analogy */}
                      <div className="p-2.5 rounded-xl bg-[#EA580C]/[0.07] dark:bg-[#EA580C]/[0.1] border border-[#EA580C]/20 flex items-start gap-2">
                        <MagicStar size={14} variant="Bold" className="text-[#EA580C] shrink-0 mt-0.5" />
                        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          <strong className="text-zinc-950 dark:text-white">Analogia:</strong>{' '}
                          {item.everydayAnalogy}
                        </p>
                      </div>

                      {/* Optional opposite layer toggle */}
                      {showOtherLayer && (
                        <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 space-y-1">
                          <div className="text-[11px] font-semibold text-[#C2410C] dark:text-[#FB923C]">
                            {isBeginner ? 'Detalhes avançados (engenharia)' : 'Versão simples (para leigos)'}
                          </div>
                          <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            <InlineCodeText text={isBeginner ? item.advancedText : item.beginnerText} />
                          </p>
                        </div>
                      )}

                      {/* Footer: Mini example + toggle opposite explanation */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <code className="px-2.5 py-1 rounded-lg bg-[#111318] text-zinc-200 font-mono text-[11px] border border-zinc-800 max-w-full overflow-x-auto">
                          {item.miniExample}
                        </code>
                        <button
                          type="button"
                          onClick={() => toggleBoth(item.id)}
                          className="text-[11px] font-semibold text-[#C2410C] dark:text-[#FB923C] hover:underline whitespace-nowrap"
                        >
                          {showOtherLayer
                            ? 'Ocultar camada extra'
                            : isBeginner
                            ? 'Ver detalhes avançados →'
                            : 'Ver explicação simples →'}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
