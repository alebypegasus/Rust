import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Game,
  Cup,
  Flash,
  TickCircle,
  CloseCircle,
  Play,
  ArrowRight2,
  Refresh,
  Code1,
  MagicStar,
} from 'iconsax-react';
import {
  COMPILE_GAME_ROUNDS,
  TOKEN_PUZZLE_ROUNDS,
  OUTPUT_QUIZ_ROUNDS,
} from '../data/presentationAndGames';
import { useClassroom } from '../context/ClassroomContext';
import { RustBattle } from './RustBattle';
import { InlineCodeText } from './InlineCodeText';

type GameTab = 'compile' | 'puzzle' | 'output' | 'battle';

export function RustGamesArena() {
  const { loadCodeInPlayground } = useClassroom();
  const [activeTab, setActiveTab] = useState<GameTab>('compile');

  // Shared fun session score
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalPlayed, setTotalPlayed] = useState(0);

  // Game 1: Compila ou Dá Erro?
  const [compileIdx, setCompileIdx] = useState(0);
  const [compileChoice, setCompileChoice] = useState<boolean | null>(null);

  // Game 2: Salve o Código! (Token Puzzle)
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [pickedToken, setPickedToken] = useState<string | null>(null);

  // Game 3: Qual é a Saída?
  const [outputIdx, setOutputIdx] = useState(0);
  const [pickedOutputIdx, setPickedOutputIdx] = useState<number | null>(null);

  const registerAnswer = (isCorrect: boolean, points = 20) => {
    setTotalPlayed((t) => t + 1);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        setXp((x) => x + points + Math.min(next - 1, 4) * 5);
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const resetSessionScore = () => {
    setXp(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setTotalPlayed(0);
    setCompileIdx(0);
    setCompileChoice(null);
    setPuzzleIdx(0);
    setPickedToken(null);
    setOutputIdx(0);
    setPickedOutputIdx(null);
  };

  const compileRound = COMPILE_GAME_ROUNDS[compileIdx] ?? COMPILE_GAME_ROUNDS[0];
  const puzzleRound = TOKEN_PUZZLE_ROUNDS[puzzleIdx] ?? TOKEN_PUZZLE_ROUNDS[0];
  const outputRound = OUTPUT_QUIZ_ROUNDS[outputIdx] ?? OUTPUT_QUIZ_ROUNDS[0];

  const handleAnswerCompile = (choice: boolean) => {
    if (compileChoice !== null) return;
    setCompileChoice(choice);
    registerAnswer(choice === compileRound.compiles, 20);
  };

  const handleNextCompile = () => {
    setCompileChoice(null);
    setCompileIdx((i) => (i + 1) % COMPILE_GAME_ROUNDS.length);
  };

  const handlePickToken = (token: string) => {
    if (pickedToken !== null) return;
    setPickedToken(token);
    registerAnswer(token === puzzleRound.correctOption, 25);
  };

  const handleNextPuzzle = () => {
    setPickedToken(null);
    setPuzzleIdx((i) => (i + 1) % TOKEN_PUZZLE_ROUNDS.length);
  };

  const handlePickOutput = (idx: number) => {
    if (pickedOutputIdx !== null) return;
    setPickedOutputIdx(idx);
    registerAnswer(idx === outputRound.correctIndex, 25);
  };

  const handleNextOutput = () => {
    setPickedOutputIdx(null);
    setOutputIdx((i) => (i + 1) % OUTPUT_QUIZ_ROUNDS.length);
  };

  return (
    <section
      id="jogos"
      className="py-16 lg:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header + Live Fun Session Scoreboard */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-1.5">
              Aprenda Se Divertindo
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Arena de Jogos Rust
            </h2>
            <p className="mt-2 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Desafios rápidos e intuitivos para jogar junto com a turma, ganhar XP e dominar o compilador sem decoreba.
            </p>
          </div>

          {/* Live Scoreboard */}
          <div className="liquid-glass rounded-2xl px-4 py-2.5 flex flex-wrap items-center gap-4 text-xs shrink-0">
            <motion.div
              key={`xp-${xp}`}
              initial={{ scale: 1.18 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="flex items-center gap-1.5 font-mono font-bold text-[#C2410C] dark:text-[#FB923C] tabular-nums"
            >
              <Cup size={16} variant="Bold" />
              <span>{xp} XP</span>
            </motion.div>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">|</span>
            <motion.div
              key={`streak-${streak}`}
              initial={{ scale: streak > 0 ? 1.15 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="flex items-center gap-1.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums"
            >
              <Flash size={15} variant="Bold" className="text-amber-500" />
              <span>Sequência: {streak}x</span>
              {bestStreak > 1 && (
                <span className="text-zinc-500 dark:text-zinc-400 font-normal">
                  (melhor {bestStreak}x)
                </span>
              )}
            </motion.div>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">|</span>
            <div className="font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
              Acertos: {correctCount}/{totalPlayed}
            </div>
            {totalPlayed > 0 && (
              <button
                type="button"
                onClick={resetSessionScore}
                aria-label="Zerar placar dos jogos"
                title="Zerar placar"
                className="w-7 h-7 rounded-lg liquid-surface flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:border-[#EA580C]/50"
              >
                <Refresh size={13} />
              </button>
            )}
          </div>
        </div>

        {/* 4 Game Mode Tabs */}
        <div
          role="tablist"
          aria-label="Modos de jogos Rust"
          className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl liquid-surface mb-6 max-w-full"
        >
          {(
            [
              ['compile', '1. Compila ou Dá Erro?'],
              ['puzzle', '2. Salve o Código!'],
              ['output', '3. Qual é a Saída?'],
              ['battle', '4. Batalha em Turma (Ao Vivo)'],
            ] as const
          ).map(([id, label]) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(id)}
                className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900/5 dark:hover:bg-white/8'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="game-tab-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#EA580C]"
                  />
                )}
                <Game size={15} variant={isActive ? 'Bold' : 'Linear'} className="relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {/* GAME 1: COMPILA OU DÁ ERRO? */}
        {activeTab === 'compile' && (
          <motion.div
            key={`compile-${compileIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="liquid-glass rounded-3xl p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 min-w-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono font-semibold text-[#C2410C] dark:text-[#FB923C]">
                    Rodada {compileIdx + 1} de {COMPILE_GAME_ROUNDS.length} · {compileRound.difficulty}
                  </span>
                  <span>Você acha que o rustc aceita esse código?</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
                  <InlineCodeText text={compileRound.title} />
                </h3>

                <pre className="p-5 rounded-2xl bg-[#111318] text-zinc-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed border border-zinc-800">
                  <code>{compileRound.code}</code>
                </pre>
              </div>

              <div className="lg:col-span-5 min-w-0 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Dê o seu palpite:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    <button
                      type="button"
                      disabled={compileChoice !== null}
                      onClick={() => handleAnswerCompile(true)}
                      className={`w-full px-5 py-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between gap-3 ${
                        compileChoice === null
                          ? 'liquid-surface hover:border-emerald-500/60 text-zinc-950 dark:text-white'
                          : compileRound.compiles
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : compileChoice === true
                          ? 'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200'
                          : 'liquid-surface opacity-55 text-zinc-500'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <TickCircle size={20} variant="Bold" className="text-emerald-500 shrink-0" />
                        <span>Compila liso!</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={compileChoice !== null}
                      onClick={() => handleAnswerCompile(false)}
                      className={`w-full px-5 py-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between gap-3 ${
                        compileChoice === null
                          ? 'liquid-surface hover:border-red-500/60 text-zinc-950 dark:text-white'
                          : !compileRound.compiles
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : compileChoice === false
                          ? 'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200'
                          : 'liquid-surface opacity-55 text-zinc-500'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <CloseCircle size={20} variant="Bold" className="text-red-500 shrink-0" />
                        <span>Erro do compilador!</span>
                      </span>
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {compileChoice !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className={`p-4 rounded-2xl border space-y-3 ${
                        compileChoice === compileRound.compiles
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-950 dark:text-emerald-100'
                          : 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-100'
                      }`}
                    >
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {compileChoice === compileRound.compiles ? (
                        <TickCircle size={18} variant="Bold" className="text-emerald-500" />
                      ) : (
                        <CloseCircle size={18} variant="Bold" className="text-amber-500" />
                      )}
                      <span>
                        {compileChoice === compileRound.compiles
                          ? 'Acertou! +20 XP'
                          : 'Quase lá! Veja o motivo:'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      <InlineCodeText text={compileRound.explanation} />
                    </p>
                    <p className="text-xs opacity-85">
                      Dica: <InlineCodeText text={compileRound.tip} />
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => loadCodeInPlayground(compileRound.code, compileRound.title)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-900 dark:text-zinc-100"
                      >
                        <Play size={13} variant="Bold" className="text-[#EA580C]" />
                        <span>Testar no Playground</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleNextCompile}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold"
                      >
                        <span>Próxima Rodada</span>
                        <ArrowRight2 size={14} />
                      </button>
                    </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {/* GAME 2: SALVE O CÓDIGO! (TOKEN PUZZLE) */}
        {activeTab === 'puzzle' && (
          <motion.div
            key={`puzzle-${puzzleIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="liquid-glass rounded-3xl p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 min-w-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono font-semibold text-[#C2410C] dark:text-[#FB923C]">
                    Quebra-Cabeça {puzzleIdx + 1} de {TOKEN_PUZZLE_ROUNDS.length} · {puzzleRound.difficulty}
                  </span>
                  <span>Clique na peça que completa o código</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
                  {puzzleRound.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  <InlineCodeText text={puzzleRound.goal} />
                </p>

                <pre className="p-5 rounded-2xl bg-[#111318] text-zinc-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed border border-zinc-800 whitespace-pre-wrap">
                  <span>{puzzleRound.codeBefore}</span>
                  <span
                    className={`inline-block px-2 py-0.5 mx-0.5 rounded font-bold ${
                      pickedToken === null
                        ? 'bg-[#EA580C]/30 text-[#FB923C] border border-[#EA580C]'
                        : pickedToken === puzzleRound.correctOption
                        ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500'
                        : 'bg-red-500/30 text-red-300 border border-red-500'
                    }`}
                  >
                    {pickedToken ?? '___'}
                  </span>
                  <span>{puzzleRound.codeAfter}</span>
                </pre>
              </div>

              <div className="lg:col-span-5 min-w-0 space-y-4">
                <div className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                  <Code1 size={16} className="text-[#EA580C]" />
                  <span>Escolha a peça correta:</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {puzzleRound.options.map((opt) => {
                    const isPicked = pickedToken === opt;
                    const isRight = opt === puzzleRound.correctOption;
                    let cls =
                      'liquid-surface hover:border-[#EA580C]/60 text-zinc-950 dark:text-white';
                    if (pickedToken !== null) {
                      if (isRight) {
                        cls =
                          'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                      } else if (isPicked) {
                        cls = 'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200';
                      } else {
                        cls = 'liquid-surface opacity-50 text-zinc-500';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={pickedToken !== null}
                        onClick={() => handlePickToken(opt)}
                        className={`px-4 py-3.5 rounded-2xl border font-mono text-sm font-bold transition-all text-center ${cls}`}
                      >
                        {opt.trim() || opt}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {pickedToken !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className={`p-4 rounded-2xl border space-y-3 ${
                        pickedToken === puzzleRound.correctOption
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-950 dark:text-emerald-100'
                          : 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <MagicStar size={17} variant="Bold" className="text-[#EA580C]" />
                        <span>
                          {pickedToken === puzzleRound.correctOption
                            ? 'Código salvo! +25 XP'
                            : `A peça certa era "${puzzleRound.correctOption.trim()}"`}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed">
                        <InlineCodeText text={puzzleRound.explanation} />
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => loadCodeInPlayground(puzzleRound.fullCode, puzzleRound.title)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-900 dark:text-zinc-100"
                        >
                          <Play size={13} variant="Bold" className="text-[#EA580C]" />
                          <span>Testar Completo</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleNextPuzzle}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold"
                        >
                          <span>Próximo Puzzle</span>
                          <ArrowRight2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {/* GAME 3: QUAL É A SAÍDA? */}
        {activeTab === 'output' && (
          <motion.div
            key={`output-${outputIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="liquid-glass rounded-3xl p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 min-w-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono font-semibold text-[#C2410C] dark:text-[#FB923C]">
                    Desafio {outputIdx + 1} de {OUTPUT_QUIZ_ROUNDS.length} · {outputRound.difficulty}
                  </span>
                  <span>Qual será a saída impressa?</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
                  {outputRound.title}
                </h3>

                <pre className="p-5 rounded-2xl bg-[#111318] text-zinc-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed border border-zinc-800">
                  <code>{outputRound.code}</code>
                </pre>
              </div>

              <div className="lg:col-span-6 min-w-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {outputRound.options.map((opt, idx) => {
                    const isPicked = pickedOutputIdx === idx;
                    const isRight = idx === outputRound.correctIndex;
                    let cls =
                      'liquid-surface hover:border-[#EA580C]/60 text-zinc-950 dark:text-white';
                    if (pickedOutputIdx !== null) {
                      if (isRight) {
                        cls =
                          'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                      } else if (isPicked) {
                        cls = 'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200';
                      } else {
                        cls = 'liquid-surface opacity-55 text-zinc-500';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={pickedOutputIdx !== null}
                        onClick={() => handlePickOutput(idx)}
                        className={`px-4 py-3.5 rounded-2xl border font-mono text-sm font-semibold text-left flex items-center justify-between gap-2 transition-all ${cls}`}
                      >
                        <span>{opt}</span>
                        {pickedOutputIdx !== null && isRight && (
                          <TickCircle size={17} variant="Bold" className="text-emerald-500 shrink-0" />
                        )}
                        {pickedOutputIdx !== null && isPicked && !isRight && (
                          <CloseCircle size={17} variant="Bold" className="text-red-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {pickedOutputIdx !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className={`p-4 rounded-2xl border space-y-3 ${
                        pickedOutputIdx === outputRound.correctIndex
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-950 dark:text-emerald-100'
                          : 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-100'
                      }`}
                    >
                      <p className="text-xs sm:text-sm leading-relaxed">
                        <InlineCodeText text={outputRound.explanation} />
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => loadCodeInPlayground(outputRound.code, outputRound.title)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-900 dark:text-zinc-100"
                        >
                          <Play size={13} variant="Bold" className="text-[#EA580C]" />
                          <span>Rodar de verdade</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleNextOutput}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold"
                        >
                          <span>Próximo Desafio</span>
                          <ArrowRight2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {/* GAME 4: RUST BATTLE AO VIVO */}
        {activeTab === 'battle' && <RustBattle embedded />}
      </div>
    </section>
  );
}
