import React, { useState } from 'react';
import {
  ArrowLeft2,
  ArrowRight2,
  Play,
  Ram2,
  TickCircle,
  MagicStar,
  Code1,
} from 'iconsax-react';
import { PRESENTATION_SLIDES } from '../data/presentationAndGames';
import { useClassroom } from '../context/ClassroomContext';
import { InlineCodeText } from './InlineCodeText';

export function PresentationDeck() {
  const { loadCodeInPlayground } = useClassroom();
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = PRESENTATION_SLIDES[slideIdx] ?? PRESENTATION_SLIDES[0];
  const totalSlides = PRESENTATION_SLIDES.length;

  const goPrev = () => setSlideIdx((i) => Math.max(0, i - 1));
  const goNext = () => setSlideIdx((i) => Math.min(totalSlides - 1, i + 1));

  return (
    <section
      id="apresentacao"
      className="py-16 lg:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header + Slide Counter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-1.5">
              Apresentação Guiada em Slides
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Entenda Rust em 6 Passos Claros
            </h2>
            <p className="mt-2 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Avance slide por slide durante a aula, visualize o fluxo mental e clique para testar qualquer exemplo ao vivo.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              disabled={slideIdx === 0}
              aria-label="Slide anterior"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 disabled:opacity-40 hover:border-[#EA580C]/50 whitespace-nowrap shrink-0"
            >
              <ArrowLeft2 size={15} />
              <span>Anterior</span>
            </button>
            <span className="font-mono text-xs font-semibold text-zinc-600 dark:text-zinc-300 px-2 tabular-nums">
              {slideIdx + 1} / {totalSlides}
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={slideIdx === totalSlides - 1}
              aria-label="Próximo slide"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <span>Próximo</span>
              <ArrowRight2 size={15} />
            </button>
          </div>
        </div>

        {/* Slide Selector Rail */}
        <div
          role="tablist"
          aria-label="Slides da apresentação"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              goNext();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              goPrev();
            }
          }}
          className="flex items-center gap-1.5 p-1.5 rounded-2xl liquid-surface mb-6 overflow-x-auto rust-scroll max-w-full"
        >
          {PRESENTATION_SLIDES.map((s, idx) => {
            const active = idx === slideIdx;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSlideIdx(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                  active
                    ? 'bg-[#EA580C] text-white'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/8'
                }`}
              >
                <span className="font-mono opacity-80">{s.number}</span>
                <span>{s.title.split(':')[0].split('(')[0].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Keynote Stage */}
        <div className="liquid-glass rounded-3xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Concept, Bullets, Flow Diagram & Classroom Analogy */}
            <div className="lg:col-span-6 min-w-0 space-y-5">
              <div>
                <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FB923C] mb-1">
                  Slide {slide.number} · Conceito Fundamental
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white leading-tight">
                  {slide.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {slide.subtitle}
                </p>
              </div>

              <ul className="space-y-3">
                {slide.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed"
                  >
                    <TickCircle size={17} variant="Bold" className="text-[#EA580C] shrink-0 mt-0.5" />
                    <span>
                      <InlineCodeText text={bullet} />
                    </span>
                  </li>
                ))}
              </ul>

              {/* Visual Flow Strip */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {slide.flowSteps.map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-zinc-100">
                      {step}
                    </span>
                    {i < slide.flowSteps.length - 1 && (
                      <span aria-hidden="true" className="text-[#EA580C] font-mono text-xs font-bold">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Classroom Analogy */}
              <div className="p-4 rounded-2xl liquid-surface space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                  <MagicStar size={15} variant="Bold" />
                  <span>{slide.analogyTitle}</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {slide.analogyText}
                </p>
              </div>
            </div>

            {/* Right: Runnable Code & Quick Actions */}
            <div className="lg:col-span-6 min-w-0 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-[#111318]">
                <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-300 min-w-0">
                    <Code1 size={16} className="text-[#FB923C] shrink-0" />
                    <span className="truncate">{slide.codeTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadCodeInPlayground(slide.code, slide.playgroundTitle)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play size={14} variant="Bold" />
                    <span>Testar no Playground</span>
                  </button>
                </div>

                <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-zinc-100 overflow-x-auto leading-relaxed rust-scroll">
                  <code>{slide.code}</code>
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {slide.jumpToMemory ? (
                  <a
                    href="#memoria"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50"
                  >
                    <Ram2 size={15} className="text-[#EA580C]" />
                    <span>Ver animação na Memória</span>
                  </a>
                ) : (
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    Dica: clique em &ldquo;Testar no Playground&rdquo; para rodar e alterar com a turma.
                  </span>
                )}

                <a
                  href="#jogos"
                  className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] hover:underline"
                >
                  Praticar nos Jogos →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
