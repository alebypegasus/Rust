import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LampCharge,
  Cpu,
  TickCircle,
  ArrowRight2,
  ShieldTick,
  Book1,
} from 'iconsax-react';
import { REAL_WORLD_APP_CASES, type RealWorldAppCase } from '../data/realWorldAppsData';
import { useClassroom } from '../context/ClassroomContext';
import { RUST_SPRING, StaggerContainer, StaggerItem } from './MotionReveal';

export function RealWorldAppsShowcase() {
  const { audienceLevel, setAudienceLevel, openGlossaryWithTerm } = useClassroom();
  const [selectedCase, setSelectedCase] = useState<RealWorldAppCase | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const isBeginner = audienceLevel === 'beginner';

  return (
    <section
      id="apps-reais"
      className="py-16 sm:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="rust-container space-y-8">
        {/* Section Header + Global Depth Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C]/12 border border-[#EA580C]/25 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
              <ShieldTick size={14} variant="Bold" />
              <span>Onde Você Usa Rust Todo Dia (Mesmo Sem Saber)</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-zinc-950 dark:text-white text-balance">
              Aplicativos e plataformas famosas movidos a Rust
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {isBeginner
                ? 'Você não precisa ser programador para sentir o efeito do Rust: ele está por trás de chats, sites, celulares e serviços de nuvem que você usa todos os dias, deixando tudo mais rápido e seguro.'
                : 'Casos reais de produção com métricas públicas de CPU, RAM, latência p99 e redução de CVEs de memória — mostrando exatamente qual gargalo motivou a adoção de Rust.'}
            </p>
          </div>

          {/* Inline Depth Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex p-1 rounded-xl liquid-surface border border-zinc-200/80 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setAudienceLevel('beginner')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isBeginner
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                <LampCharge size={14} variant="Bold" />
                <span>Visão Leiga</span>
              </button>
              <button
                type="button"
                onClick={() => setAudienceLevel('advanced')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  !isBeginner
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                <Cpu size={14} variant="Bold" />
                <span>Visão Engenharia</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => openGlossaryWithTerm('')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 transition-colors"
            >
              <Book1 size={14} className="text-[#EA580C]" />
              <span>Glossário</span>
            </button>
          </div>
        </div>

        {/* 6 Real-World App Cards Grid */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 xl:gap-6">
          {REAL_WORLD_APP_CASES.map((item) => {
            const imgFailed = Boolean(failedImages[item.id]);
            return (
              <StaggerItem key={item.id}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={RUST_SPRING}
                  className="h-full flex flex-col rounded-2xl overflow-hidden liquid-glass border border-zinc-200/80 dark:border-white/10 hover:border-[#EA580C]/45 transition-colors"
                >
                  {/* 16:9 Editorial Image */}
                  <div className="relative aspect-[16/9] bg-zinc-950 overflow-hidden">
                    {!imgFailed ? (
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-400 text-xs font-mono">
                        {item.title}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-medium text-zinc-100">
                          {item.category}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white text-[11px] font-semibold shadow-sm">
                          {item.metricBadge}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-lg text-white leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-xs font-mono text-emerald-300 font-semibold mt-0.5">
                          {item.headlineMetric}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      {/* Migration Pill */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300">
                          Antes: {item.beforeTech}
                        </span>
                        <span className="text-[#EA580C] font-bold">→</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold">
                          Depois: {item.afterTech}
                        </span>
                      </div>

                      {/* Audience-adapted explanation */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${item.id}-${audienceLevel}`}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="space-y-2"
                        >
                          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                            {isBeginner ? item.forBeginners : item.forAdvanced}
                          </p>
                          <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] flex items-start gap-2">
                            <TickCircle
                              size={15}
                              variant="Bold"
                              className="text-[#EA580C] shrink-0 mt-0.5"
                            />
                            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                              {isBeginner ? item.everydayFeeling : item.engineeringTakeaway}
                            </p>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                        {item.sourceLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedCase(item)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Ver ambas visões</span>
                        <ArrowRight2 size={13} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Detailed Side-by-Side Modal (Both Beginner + Advanced Views Together) */}
        <AnimatePresence>
          {selectedCase && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label={`Detalhes do caso ${selectedCase.title}`}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedCase(null)}
                className="fixed inset-0 bg-black/65 backdrop-blur-xs"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={RUST_SPRING}
                className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#111318] border border-zinc-200 dark:border-zinc-800 shadow-2xl rust-scroll"
              >
                <div className="relative aspect-[16/6.5] bg-zinc-950 overflow-hidden">
                  <img
                    src={selectedCase.image}
                    alt={selectedCase.imageAlt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-5 flex flex-col justify-end">
                    <span className="text-xs font-mono text-[#FB923C] font-semibold">
                      {selectedCase.category} · {selectedCase.headlineMetric}
                    </span>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-white">
                      {selectedCase.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCase(null)}
                    className="absolute top-3.5 right-3.5 px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black text-white text-xs font-semibold border border-white/15"
                  >
                    Fechar
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap gap-2 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                      Antes: {selectedCase.beforeTech}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold">
                      Depois: {selectedCase.afterTech}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#EA580C]/[0.07] dark:bg-[#EA580C]/[0.1] border border-[#EA580C]/25 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#C2410C] dark:text-[#FB923C]">
                        <LampCharge size={15} variant="Bold" />
                        <span>Para Iniciantes / Leigos</span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        {selectedCase.forBeginners}
                      </p>
                      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 pt-1 border-t border-[#EA580C]/20">
                        {selectedCase.everydayFeeling}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        <Cpu size={15} variant="Bold" />
                        <span>Para Desenvolvedores / Engenharia</span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        {selectedCase.forAdvanced}
                      </p>
                      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                        {selectedCase.engineeringTakeaway}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                    Fonte pública: {selectedCase.sourceLabel}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
