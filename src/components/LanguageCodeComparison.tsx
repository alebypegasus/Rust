import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Code1,
  Play,
  ShieldTick,
  CloseCircle,
  Warning2,
  LampCharge,
  Cpu,
  Flash,
  Ram2,
} from 'iconsax-react';
import {
  CODE_COMPARISON_SCENARIOS,
  COMPARED_LANGUAGES,
  type ComparedLangId,
  type CodeVariant,
} from '../data/codeComparisonData';
import { useClassroom } from '../context/ClassroomContext';
import { InlineCodeText } from './InlineCodeText';
import { RUST_SPRING, SpotlightCard } from './MotionReveal';

function CodePanel({
  title,
  subtitle,
  variant,
  isRust,
  isBeginner,
}: {
  title: string;
  subtitle: string;
  variant: CodeVariant;
  isRust: boolean;
  isBeginner: boolean;
}) {
  const lines = variant.code.split('\n');
  const highlightSet = new Set(variant.highlightLines);

  const badgeStyles =
    variant.behaviorTone === 'safe'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
      : variant.behaviorTone === 'danger'
      ? 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35'
      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35';

  const ToneIcon =
    variant.behaviorTone === 'safe'
      ? ShieldTick
      : variant.behaviorTone === 'danger'
      ? CloseCircle
      : Warning2;

  return (
    <SpotlightCard
      hoverLift={false}
      glowColor={isRust ? 'rgba(234, 88, 12, 0.16)' : 'rgba(161, 161, 170, 0.10)'}
      className={`rounded-2xl border transition-colors ${
        isRust
          ? 'border-[#EA580C]/55 bg-white dark:bg-[#12141A] shadow-lg shadow-[#EA580C]/8'
          : 'border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#12141A]'
      }`}
    >
      <div className="flex flex-col justify-between h-full">
      <div>
        {/* Panel Top Header */}
        <div
          className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
            isRust
              ? 'bg-[#EA580C]/[0.09] dark:bg-[#EA580C]/[0.12] border-[#EA580C]/25'
              : 'bg-zinc-100/80 dark:bg-zinc-900/70 border-zinc-200/80 dark:border-zinc-800'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`font-display font-bold text-sm sm:text-base ${
                  isRust ? 'text-[#C2410C] dark:text-[#FB923C]' : 'text-zinc-900 dark:text-white'
                }`}
              >
                {title}
              </span>
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                {variant.fileName}
              </span>
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{subtitle}</div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${badgeStyles}`}
          >
            <ToneIcon size={13} variant="Bold" className="shrink-0" />
            <span>{variant.behaviorBadge}</span>
          </span>
        </div>

        {/* Code Display */}
        <div className="p-3.5 sm:p-4 bg-[#111318] font-mono text-xs leading-relaxed overflow-x-auto rust-scroll">
          {lines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const highlighted = highlightSet.has(lineNum);
            return (
              <div
                key={lineNum}
                className={`flex items-center gap-3 px-2 py-0.5 rounded min-w-max border-l-2 ${
                  highlighted
                    ? isRust
                      ? 'bg-[#EA580C]/20 border-[#EA580C] text-white font-medium'
                      : variant.behaviorTone === 'danger'
                      ? 'bg-red-500/20 border-red-500 text-white font-medium'
                      : 'bg-amber-500/18 border-amber-400 text-white font-medium'
                    : 'border-transparent text-zinc-300'
                }`}
              >
                <span
                  className={`select-none w-4 text-right shrink-0 tabular-nums ${
                    highlighted
                      ? isRust
                        ? 'text-[#FB923C] font-bold'
                        : variant.behaviorTone === 'danger'
                        ? 'text-red-400 font-bold'
                        : 'text-amber-300 font-bold'
                      : 'text-zinc-600'
                  }`}
                >
                  {lineNum}
                </span>
                <span className="whitespace-pre">{lineText || ' '}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verdict Metrics + Beginner/Advanced Explanation */}
      <div className="p-4 space-y-3 border-t border-zinc-200/80 dark:border-zinc-800">
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="p-2 rounded-xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200/70 dark:border-zinc-800">
            <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 font-medium">
              <ShieldTick size={12} className={isRust ? 'text-emerald-500' : 'text-zinc-400'} />
              <span>Segurança</span>
            </div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 leading-snug">
              {variant.safetyLabel}
            </div>
          </div>

          <div className="p-2 rounded-xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200/70 dark:border-zinc-800">
            <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 font-medium">
              <Flash size={12} className={isRust ? 'text-[#EA580C]' : 'text-zinc-400'} />
              <span>Velocidade</span>
            </div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 leading-snug">
              {variant.speedLabel}
            </div>
          </div>

          <div className="p-2 rounded-xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200/70 dark:border-zinc-800">
            <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 font-medium">
              <Ram2 size={12} className={isRust ? 'text-emerald-500' : 'text-zinc-400'} />
              <span>Memória</span>
            </div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 leading-snug">
              {variant.memoryLabel}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <strong className="text-zinc-950 dark:text-white">
            {isBeginner ? 'Explicação simples: ' : 'Análise técnica: '}
          </strong>
          <InlineCodeText text={isBeginner ? variant.beginnerNote : variant.advancedNote} />
        </p>
      </div>
      </div>
    </SpotlightCard>
  );
}

export function LanguageCodeComparison() {
  const { audienceLevel, setAudienceLevel, loadCodeInPlayground } = useClassroom();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [comparedLang, setComparedLang] = useState<ComparedLangId>('python');

  const scenario = CODE_COMPARISON_SCENARIOS[scenarioIdx] ?? CODE_COMPARISON_SCENARIOS[0];
  const langMeta =
    COMPARED_LANGUAGES.find((l) => l.id === comparedLang) ?? COMPARED_LANGUAGES[0];
  const comparedVariant = scenario.comparisons[comparedLang];
  const isBeginner = audienceLevel === 'beginner';

  return (
    <section
      id="comparar-codigo"
      className="py-16 sm:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="rust-container space-y-7">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C]/12 border border-[#EA580C]/25 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
              <Code1 size={14} variant="Bold" />
              <span>Diferenças Reais de Código Lado a Lado</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-zinc-950 dark:text-white text-balance">
              Rust vs Python, JavaScript, C++, Java e Go na prática
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Escolha uma situação real do dia a dia e compare linha por linha o que acontece em outras linguagens versus como Rust protege e acelera o mesmo código.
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
              <span>Avançado (Devs)</span>
            </button>
          </div>
        </div>

        {/* Scenario + Language Control Bar */}
        <div className="p-4 sm:p-5 rounded-2xl liquid-glass space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            {/* 6 Scenario Buttons */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                1. Escolha o cenário ({CODE_COMPARISON_SCENARIOS.length} comparações)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CODE_COMPARISON_SCENARIOS.map((sc, idx) => {
                  const active = idx === scenarioIdx;
                  return (
                    <motion.button
                      key={sc.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setScenarioIdx(idx)}
                      className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'text-white'
                          : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/50'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="code-diff-scenario-pill"
                          transition={RUST_SPRING}
                          className="absolute inset-0 rounded-xl bg-[#EA580C] shadow-sm shadow-[#EA580C]/25"
                        />
                      )}
                      <span className="relative z-10">
                        {idx + 1}. {sc.shortLabel}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* 5 Language Buttons */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                2. Comparar Rust contra
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COMPARED_LANGUAGES.map((lang) => {
                  const active = lang.id === comparedLang;
                  return (
                    <motion.button
                      key={lang.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setComparedLang(lang.id)}
                      className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'text-white dark:text-zinc-950'
                          : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/50'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="code-diff-lang-pill"
                          transition={RUST_SPRING}
                          className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100"
                        />
                      )}
                      <span className="relative z-10">{lang.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Scenario Goal */}
          <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="font-display font-bold text-base sm:text-lg text-zinc-950 dark:text-white">
                {scenario.title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                <InlineCodeText text={isBeginner ? scenario.beginnerGoal : scenario.advancedGoal} />
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() =>
                loadCodeInPlayground(scenario.playgroundCode, scenario.playgroundTitle)
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-md shadow-[#EA580C]/20"
            >
              <Play size={14} variant="Bold" />
              <span>Testar versão Rust no Playground</span>
            </motion.button>
          </div>
        </div>

        {/* Mirrored Side-by-Side Comparison Panels */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${scenario.id}-${comparedLang}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={RUST_SPRING}
            className="grid grid-cols-1 lg:grid-cols-2 gap-5 xl:gap-6 items-stretch"
          >
            <CodePanel
              title={langMeta.label}
              subtitle={langMeta.runtime}
              variant={comparedVariant}
              isRust={false}
              isBeginner={isBeginner}
            />
            <CodePanel
              title="Rust (Compilado via LLVM)"
              subtitle="Ahead-of-Time · Borrow Checker · Zero GC"
              variant={scenario.rust}
              isRust={true}
              isBeginner={isBeginner}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
