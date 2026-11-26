import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Diagram,
  Book1,
  ExportSquare,
  TickCircle,
  CloseCircle,
  ArrowUp2,
  Star1,
  Play,
} from 'iconsax-react';
import {
  VISUAL_DEMOS,
  QUICK_CHALLENGES,
  OFFICIAL_REFERENCES,
} from '../data/rustLabsData';
import { useClassroom } from '../context/ClassroomContext';
import { EcosystemComparer } from './EcosystemComparer';

export function EcosystemDemosChallenges() {
  const { loadCodeInPlayground, roomState } = useClassroom();

  // Visual Demos state
  const [demoId, setDemoId] = useState(VISUAL_DEMOS[0].id);
  const [demoStepIdx, setDemoStepIdx] = useState(0);
  const activeDemo = VISUAL_DEMOS.find((d) => d.id === demoId) ?? VISUAL_DEMOS[0];

  // Quick Challenges state
  const [levelFilter, setLevelFilter] = useState<string>('Todos');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const filteredChallenges = QUICK_CHALLENGES.filter(
    (ch) => levelFilter === 'Todos' || ch.level === levelFilter
  );

  const spotlightId = roomState?.spotlightChallengeId;
  const spotlightChallenge = QUICK_CHALLENGES.find((q) => q.id === spotlightId);

  return (
    <>
      {/* 8 — COMPARATIVO DO ECOSSISTEMA RUST */}
      <EcosystemComparer />

      {/* 9 — DEMONSTRAÇÕES VISUAIS (11 Conceitos Fundamentais) */}
      <section
        id="demonstracoes"
        className="py-20 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Fluxogramas e Sequências Animadas
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Demonstrações Visuais
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Explore os 11 pilares técnicos da linguagem em cinco dimensões: conceito, código, visualização interativa, resultado e explicação.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Selector Rail */}
            <div className="lg:col-span-4 min-w-0 flex flex-wrap lg:flex-col gap-1.5">
              {VISUAL_DEMOS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDemoId(d.id);
                    setDemoStepIdx(0);
                  }}
                  className={`text-left px-4 py-3 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center gap-2.5 ${
                    demoId === d.id
                      ? 'bg-[#EA580C] text-white font-semibold'
                      : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40'
                  }`}
                >
                  <Diagram size={16} className="shrink-0" />
                  <span>{d.title}</span>
                </button>
              ))}
            </div>

            {/* 5-part Demo Panel */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDemo.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-8 min-w-0 liquid-glass rounded-2xl p-5 sm:p-6 space-y-6"
              >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                    1. Conceito
                  </span>
                  <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                    {activeDemo.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
                    {activeDemo.concept}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loadCodeInPlayground(activeDemo.code, activeDemo.title)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap self-start"
                >
                  <Play size={14} variant="Bold" className="text-[#EA580C]" />
                  <span>Abrir no Playground</span>
                </button>
              </div>

              {/* 2. Código */}
              <div>
                <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
                  2. Código
                </div>
                <pre className="p-4 rounded-xl bg-[#111318] text-zinc-100 font-mono text-xs overflow-x-auto leading-relaxed">
                  <code>{activeDemo.code}</code>
                </pre>
              </div>

              {/* 3. Visualização SVG Interativa */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    3. Visualização Sequencial
                  </span>
                  <span className="font-mono text-xs text-zinc-500">
                    Clique em uma etapa para inspecionar
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {activeDemo.steps.map((st, idx) => {
                    const active = idx === Math.min(demoStepIdx, activeDemo.steps.length - 1);
                    return (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => setDemoStepIdx(idx)}
                        className={`text-left p-3.5 rounded-xl border transition-all ${
                          active
                            ? 'border-[#EA580C] bg-[#EA580C]/12'
                            : 'liquid-surface hover:border-[#EA580C]/40'
                        }`}
                      >
                        <div className="font-mono text-[11px] font-bold text-[#C2410C] dark:text-[#FB923C]">
                          {st.label}
                        </div>
                        <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1">{st.detail}</p>
                        <div className="mt-2 font-mono text-[11px] px-2 py-1 rounded bg-zinc-900/90 text-zinc-100 truncate">
                          {st.highlight}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Resultado & 5. Explicação */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200/70 dark:border-white/10">
                <div className="p-4 rounded-xl liquid-surface">
                  <div className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] mb-1">
                    4. Resultado observado
                  </div>
                  <p className="text-sm font-mono text-zinc-900 dark:text-zinc-100">
                    {activeDemo.output}
                  </p>
                </div>
                <div className="p-4 rounded-xl liquid-surface">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                    5. Explicação técnica
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {activeDemo.explanation}
                  </p>
                </div>
              </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 10 — DESAFIOS E EXERCÍCIOS */}
      <section
        id="desafios"
        className="py-20 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
                Fixação Imediata em Sala
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
                Desafios e Exercícios Rápidos
              </h2>
              <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
                Responda diretamente na página para receber feedback pedagógico imediato sobre o porquê de cada alternativa estar certa ou errada.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl liquid-surface self-start max-w-full overflow-x-auto rust-scroll">
              {['Todos', 'Iniciante', 'Intermediário', 'Avançado', 'Especialista'].map((lvl) => {
                const isActive = levelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isActive ? 'text-white font-semibold' : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="quiz-level-pill"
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

          {/* Professor Classroom Spotlight */}
          {spotlightChallenge && (
            <div className="mb-8 p-5 rounded-2xl border-2 border-[#EA580C] bg-[#EA580C]/8">
              <div className="flex items-center gap-2 text-xs font-bold text-[#C2410C] dark:text-[#FB923C] mb-1">
                <Star1 size={16} variant="Bold" />
                <span>Desafio projetado pelo professor para a turma agora</span>
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                {spotlightChallenge.title} ({spotlightChallenge.type})
              </h3>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-1">
                {spotlightChallenge.prompt}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredChallenges.map((ch) => {
              const picked = selectedAnswers[ch.id];
              const answered = picked !== undefined;
              const isCorrect = picked === ch.correctIndex;

              return (
                <div key={ch.id} className="liquid-glass rounded-2xl min-w-0 overflow-hidden p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{ch.type}</span>
                      <span className="font-medium text-[#C2410C] dark:text-[#FB923C]">{ch.level}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                      {ch.title}
                    </h3>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {ch.prompt}
                    </p>

                    {ch.code && (
                      <pre className="p-3.5 rounded-xl bg-[#111318] text-zinc-100 font-mono text-xs overflow-x-auto">
                        <code>{ch.code}</code>
                      </pre>
                    )}

                    <div className="space-y-2 pt-1">
                      {ch.options.map((opt, idx) => {
                        const isThisPicked = picked === idx;
                        const isThisCorrect = ch.correctIndex === idx;
                        let style = 'liquid-surface hover:border-[#EA580C]/50 text-zinc-800 dark:text-zinc-200';
                        if (answered) {
                          if (isThisCorrect) {
                            style = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200';
                          } else if (isThisPicked) {
                            style = 'border-red-500 bg-red-500/12 text-red-800 dark:text-red-200';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [ch.id]: idx }))
                            }
                            className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-center justify-between gap-3 ${style}`}
                          >
                            <span className="font-mono sm:font-sans">{opt}</span>
                            {answered && isThisCorrect && (
                              <TickCircle size={16} variant="Bold" className="text-emerald-500 shrink-0" />
                            )}
                            {answered && isThisPicked && !isThisCorrect && (
                              <CloseCircle size={16} variant="Bold" className="text-red-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {answered && (
                    <div
                      className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 border border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-900 dark:text-amber-200 border border-amber-500/30'
                      }`}
                    >
                      <strong className="block mb-1">
                        {isCorrect ? 'Resposta correta!' : 'Reveja o conceito:'}
                      </strong>
                      {ch.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13 — REFERÊNCIAS OFICIAIS & QUIET FOOTER */}
      <section
        id="referencias"
        className="py-20 lg:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Fontes Técnicas Oficiais
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Documentação e Referências Rust
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Explore a documentação primária mantida pelo projeto Rust e os recursos oficiais usados nesta aula.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OFFICIAL_REFERENCES.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-surface rounded-2xl p-5 hover:border-[#EA580C]/55 transition-colors flex flex-col justify-between gap-3 group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{ref.category}</span>
                    <ExportSquare
                      size={14}
                      className="text-zinc-400 group-hover:text-[#EA580C] transition-colors"
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white mt-1.5 group-hover:text-[#C2410C] dark:group-hover:text-[#FB923C] transition-colors">
                    {ref.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {ref.description}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 truncate">{ref.url}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <Book1 size={16} className="text-[#EA580C]" />
            <span>
              RustLab — Ambiente interativo de ensino dedicado exclusivamente à linguagem Rust.
            </span>
          </div>

          <a
            href="#inicio"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl liquid-surface text-zinc-800 dark:text-zinc-200 font-semibold hover:border-[#EA580C]/50"
          >
            <ArrowUp2 size={14} />
            <span>Voltar ao topo</span>
          </a>
        </div>
      </footer>
    </>
  );
}
