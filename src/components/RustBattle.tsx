import React, { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { rust } from '@codemirror/lang-rust';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  Cup,
  Crown1,
  Play,
  Send2,
  Timer1,
  TickCircle,
  CloseCircle,
  ShieldTick,
  Award,
  Refresh,
  Key,
  Copy,
  Flash,
  Profile2User,
} from 'iconsax-react';
import { BATTLE_CHALLENGES } from '../data/rustLabsData';
import { useClassroom, type BattleEntry } from '../context/ClassroomContext';
import { formatElapsedClock } from '../utils/battleScoring';

export function RustBattle({ embedded = false }: { embedded?: boolean }) {
  const {
    theme,
    isProfessor,
    roomCode,
    participantName,
    setParticipantName,
    roomState,
    joinRoom,
    sendWsEvent,
    wsConnected,
  } = useClassroom();

  const activeBattleId = roomState?.battle.activeBattleId || BATTLE_CHALLENGES[0].id;
  const activeChallenge =
    BATTLE_CHALLENGES.find((b) => b.id === activeBattleId) ?? BATTLE_CHALLENGES[0];

  const [previewBattleId, setPreviewBattleId] = useState<string>(activeBattleId);
  const displayedChallenge =
    BATTLE_CHALLENGES.find((b) => b.id === previewBattleId) ?? activeChallenge;

  const [code, setCode] = useState<string>(displayedChallenge.starterCode);
  const [accessCodeInput, setAccessCodeInput] = useState<string>(roomCode);
  const [studentName, setStudentName] = useState<string>(participantName);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [joinedNotice, setJoinedNotice] = useState<string | null>(null);
  const [submittingMode, setSubmittingMode] = useState<'dryRun' | 'official' | null>(null);
  const [elapsedSecondsLive, setElapsedSecondsLive] = useState<number>(0);

  const [submissionFeedback, setSubmissionFeedback] = useState<{
    dryRun?: boolean;
    entry?: BattleEntry;
    stdout?: string;
    stderr?: string;
    error?: string;
  } | null>(null);

  const battleStatus = roomState?.battle.status || 'idle';
  const battleStartedAt = roomState?.battle.startedAt || null;
  const leaderboard = roomState?.battle.leaderboard || [];
  const history = roomState?.battle.history || [];
  const participants = roomState?.participants || [];

  // Keep Access Code input & Competitor Name synced with ClassroomContext
  useEffect(() => {
    setAccessCodeInput(roomCode);
  }, [roomCode]);

  useEffect(() => {
    setStudentName(participantName);
  }, [participantName]);

  // Sync displayed challenge when professor starts a battle in room
  useEffect(() => {
    if (battleStatus === 'active') {
      setPreviewBattleId(activeBattleId);
      const ch = BATTLE_CHALLENGES.find((b) => b.id === activeBattleId);
      if (ch) {
        setCode(ch.starterCode);
        setSubmissionFeedback(null);
      }
    }
  }, [battleStatus, activeBattleId]);

  // Live competition timer when a battle is active
  useEffect(() => {
    if (battleStatus !== 'active' || !battleStartedAt) {
      setElapsedSecondsLive(0);
      return;
    }
    const startMs = Date.parse(battleStartedAt);
    if (!Number.isFinite(startMs)) {
      setElapsedSecondsLive(0);
      return;
    }
    const updateClock = () => {
      setElapsedSecondsLive(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, [battleStatus, battleStartedAt]);

  const handleSelectBattleCard = (id: string) => {
    setPreviewBattleId(id);
    const ch = BATTLE_CHALLENGES.find((b) => b.id === id);
    if (ch) {
      setCode(ch.starterCode);
      setSubmissionFeedback(null);
    }
  };

  const handleJoinBattleRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = accessCodeInput.trim().toUpperCase().slice(0, 16) || 'RUST-101';
    const cleanName = studentName.trim().slice(0, 40) || 'Competidor';
    setAccessCodeInput(cleanCode);
    setStudentName(cleanName);
    joinRoom(cleanCode, cleanName);
    setJoinedNotice(`Conectado à arena ${cleanCode} como ${cleanName}`);
    window.setTimeout(() => setJoinedNotice(null), 3500);
  };

  const handleGenerateAccessCode = () => {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const newCode = `RUST-${suffix}`;
    setAccessCodeInput(newCode);
    joinRoom(newCode, isProfessor ? 'Professor' : studentName);
    setJoinedNotice(`Novo código de batalha criado: ${newCode}`);
    window.setTimeout(() => setJoinedNotice(null), 4000);
  };

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}/?sala=${encodeURIComponent(roomCode)}#battle`;
    try {
      await navigator.clipboard.writeText(url);
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 2500);
    } catch {
      setJoinedNotice(`Compartilhe o código: ${roomCode}`);
      window.setTimeout(() => setJoinedNotice(null), 3500);
    }
  };

  const handleEvaluateSolution = async (dryRun: boolean) => {
    const cleanName = studentName.trim();
    if (!dryRun && !cleanName) {
      setSubmissionFeedback({ error: 'Informe seu nome antes de enviar para o ranking oficial.' });
      return;
    }
    if (cleanName) {
      setParticipantName(cleanName);
    }
    setSubmittingMode(dryRun ? 'dryRun' : 'official');
    setSubmissionFeedback(null);

    try {
      const resp = await fetch('/api/battle/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode,
          participantName: cleanName || 'Treino',
          battleId: displayedChallenge.id,
          code,
          dryRun,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setSubmissionFeedback({ error: data.error || 'Falha ao avaliar submissão.' });
      } else {
        setSubmissionFeedback({
          dryRun: Boolean(data.dryRun),
          entry: data.entry,
          stdout: data.stdout,
          stderr: data.stderr,
        });
      }
    } catch {
      setSubmissionFeedback({ error: 'Erro de comunicação com o servidor de avaliação.' });
    } finally {
      setSubmittingMode(null);
    }
  };

  const arenaContent = (
    <>
      <div id="battle" className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        {!embedded ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Competição Técnica com Avaliação Real
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              RUST BATTLE
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Entre com um código de acesso, enfrente 8 modos de desafio contra suítes reais <code>#[test]</code> e dispute o ranking ao vivo por corretude, qualidade idiomática e eficiência.
            </p>
          </div>
        ) : (
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
              Batalha em Turma ao Vivo
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
              Entre com o código da sala para competir resolvendo desafios reais testados pelo compilador.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
            <div className="liquid-surface rounded-xl px-4 py-2 text-xs font-medium flex flex-wrap items-center gap-2.5">
              <Cup size={16} className="text-[#EA580C]" variant="Bold" />
              <span className="font-mono font-bold text-zinc-950 dark:text-white">
                {roomCode}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  battleStatus === 'active'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : battleStatus === 'ended'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {battleStatus === 'active'
                  ? 'Ao vivo'
                  : battleStatus === 'ended'
                  ? 'Encerrada'
                  : 'Treino aberto'}
              </span>
              {battleStatus === 'active' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    <Timer1 size={14} className="text-[#EA580C]" />
                    {formatElapsedClock(elapsedSecondsLive)}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-zinc-600 dark:text-zinc-300">
                <Profile2User size={14} />
                {participants.length} online
              </span>
            </div>

            {isProfessor && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => sendWsEvent('battle:start', { battleId: displayedChallenge.id })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Play size={14} variant="Bold" />
                  <span>Iniciar Batalha</span>
                </button>
                {battleStatus === 'active' && (
                  <button
                    type="button"
                    onClick={() => sendWsEvent('battle:end')}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Encerrar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => sendWsEvent('battle:reset')}
                  aria-label="Reiniciar ranking da batalha"
                  title="Reiniciar ranking da batalha"
                  className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 shrink-0"
                >
                  <Refresh size={15} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Battle Access Code & Competitor Entry Bar */}
        <div className="liquid-glass rounded-2xl p-4 sm:p-5 mb-6">
          <form
            onSubmit={handleJoinBattleRoom}
            className="flex flex-col lg:flex-row lg:items-end gap-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              <div className="min-w-0">
                <label
                  htmlFor="battle-access-code"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Código de Acesso da Batalha
                </label>
                <div className="relative flex items-center">
                  <Key size={15} className="absolute left-3 text-[#EA580C] pointer-events-none" />
                  <input
                    id="battle-access-code"
                    type="text"
                    value={accessCodeInput}
                    onChange={(e) => setAccessCodeInput(e.target.value.toUpperCase())}
                    placeholder="Ex: RUST-101"
                    maxLength={16}
                    className="w-full pl-9 pr-3 py-2 rounded-xl liquid-surface font-mono text-sm font-semibold uppercase text-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="battle-competitor-name"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Nome do Competidor
                </label>
                <input
                  id="battle-competitor-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Seu nome ou equipe"
                  maxLength={40}
                  className="w-full px-3.5 py-2 rounded-xl liquid-surface text-sm text-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Flash size={14} variant="Bold" />
                <span>Entrar na Batalha</span>
              </button>

              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 whitespace-nowrap shrink-0"
              >
                <Copy size={14} />
                <span>{inviteCopied ? 'Link copiado!' : 'Copiar Convite'}</span>
              </button>

              {isProfessor && (
                <button
                  type="button"
                  onClick={handleGenerateAccessCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-surface text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] hover:border-[#EA580C]/50 whitespace-nowrap shrink-0"
                >
                  <Key size={14} />
                  <span>Gerar Código</span>
                </button>
              )}
            </div>
          </form>

          {/* Connected Competitors Strip + Join Confirmation */}
          <div className="mt-3 pt-3 border-t border-zinc-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <span
                className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}
                aria-hidden="true"
              />
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                Competidores na sala {roomCode}:
              </span>
              {participants.length === 0 ? (
                <span>Aguardando participantes...</span>
              ) : (
                <span>
                  {participants
                    .slice(0, 8)
                    .map((p) => (p.role === 'professor' ? `${p.name} (Prof.)` : p.name))
                    .join(' · ')}
                  {participants.length > 8 ? ` +${participants.length - 8}` : ''}
                </span>
              )}
            </div>

            {joinedNotice && (
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {joinedNotice}
              </span>
            )}
          </div>
        </div>

        {/* 8 Battle Modes Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 mb-8">
          {BATTLE_CHALLENGES.map((ch) => {
            const selected = displayedChallenge.id === ch.id;
            const isRoomActive = battleStatus === 'active' && activeChallenge.id === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectBattleCard(ch.id)}
                className={`text-left p-3 rounded-xl border transition-all min-w-0 ${
                  selected
                    ? 'border-[#EA580C] bg-[#EA580C]/10 text-zinc-950 dark:text-white'
                    : 'liquid-surface text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40'
                }`}
              >
                <div className="text-[11px] font-mono font-semibold text-[#C2410C] dark:text-[#FB923C]">
                  {ch.number}
                </div>
                <div className="text-xs font-semibold mt-0.5 line-clamp-1">{ch.name}</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 truncate">
                  {isRoomActive ? 'Ao vivo na turma' : ch.difficulty}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Arena: Challenge + Code Editor | Live Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Problem Statement & Submission Editor */}
          <div className="lg:col-span-7 min-w-0 liquid-glass rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-zinc-200/80 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
                <span>
                  {displayedChallenge.number} · {displayedChallenge.category} ·{' '}
                  {displayedChallenge.difficulty}
                </span>
                <span>Corretude 60 · Qualidade 25 · Eficiência 15 · Tempo 5</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                  {displayedChallenge.name}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCode(displayedChallenge.starterCode);
                    setSubmissionFeedback(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg liquid-surface text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#EA580C]/40 whitespace-nowrap shrink-0"
                >
                  <Refresh size={13} />
                  <span>Restaurar Código</span>
                </button>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2 leading-relaxed">
                {displayedChallenge.prompt}
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                {displayedChallenge.evaluationHints.map((h) => (
                  <span key={h}>· {h}</span>
                ))}
              </div>
            </div>

            <CodeMirror
              value={code}
              height="270px"
              extensions={[rust()]}
              theme={theme === 'dark' ? oneDark : 'light'}
              onChange={(val) => setCode(val)}
              basicSetup={{ lineNumbers: true, autocompletion: true }}
            />

            <div className="p-4 border-t border-zinc-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={submittingMode !== null}
                onClick={() => handleEvaluateSolution(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-surface text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:border-[#EA580C]/50 transition-colors disabled:opacity-55 whitespace-nowrap shrink-0"
              >
                <Play size={15} className="text-[#EA580C]" variant="Bold" />
                <span>
                  {submittingMode === 'dryRun' ? 'Testando...' : 'Testar (Sem Ranquear)'}
                </span>
              </button>

              <button
                type="button"
                disabled={submittingMode !== null || battleStatus === 'ended'}
                onClick={() => handleEvaluateSolution(false)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-55 whitespace-nowrap shrink-0"
              >
                <Send2 size={16} />
                <span>
                  {submittingMode === 'official'
                    ? 'Avaliando e Ranqueando...'
                    : 'Enviar para Ranking Oficial'}
                </span>
              </button>
            </div>

            {/* Immediate Evaluation Feedback */}
            {submissionFeedback && (
              <div className="p-4 border-t border-zinc-200/80 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950/70 space-y-3">
                {submissionFeedback.error && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400">
                    <CloseCircle size={16} variant="Bold" />
                    <span>{submissionFeedback.error}</span>
                  </div>
                )}

                {submissionFeedback.entry && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-white">
                        {submissionFeedback.entry.testsPassed === submissionFeedback.entry.testsTotal &&
                        submissionFeedback.entry.score > 0 ? (
                          <TickCircle size={18} variant="Bold" className="text-emerald-500" />
                        ) : (
                          <CloseCircle size={18} variant="Bold" className="text-amber-500" />
                        )}
                        <span>
                          {submissionFeedback.dryRun
                            ? `Simulação (não ranqueada): ${submissionFeedback.entry.score} / 105 pts`
                            : `Ranking oficial atualizado: ${submissionFeedback.entry.score} / 105 pts`}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-zinc-500 tabular-nums">
                        Testes: {submissionFeedback.entry.testsPassed}/{submissionFeedback.entry.testsTotal}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
                      <div className="p-2 rounded-lg liquid-surface">
                        Corretude: {submissionFeedback.entry.correctnessPoints}/60
                      </div>
                      <div className="p-2 rounded-lg liquid-surface">
                        Qualidade: {submissionFeedback.entry.qualityPoints}/25
                      </div>
                      <div className="p-2 rounded-lg liquid-surface">
                        Eficiência: {submissionFeedback.entry.efficiencyPoints}/15
                      </div>
                      <div className="p-2 rounded-lg liquid-surface">
                        Tempo (2º): +{submissionFeedback.entry.speedBonusPoints}/5
                      </div>
                    </div>

                    <ul className="text-xs text-zinc-600 dark:text-zinc-300 space-y-1">
                      {submissionFeedback.entry.notes.map((n) => (
                        <li key={n}>· {n}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {(submissionFeedback.stdout || submissionFeedback.stderr) && (
                  <pre className="p-3 rounded-xl bg-[#111318] text-zinc-200 font-mono text-[11px] max-h-40 overflow-y-auto rust-scroll whitespace-pre-wrap">
                    {submissionFeedback.stdout || submissionFeedback.stderr}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* Right: Live Animated Leaderboard & Battle History */}
          <div className="lg:col-span-5 min-w-0 space-y-5">
            <div className="liquid-glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Crown1 size={18} className="text-[#EA580C]" variant="Bold" />
                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                    Ranking ao Vivo · {roomCode}
                  </h3>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {leaderboard.length} competidor(es)
                </span>
              </div>

              {leaderboard.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <ShieldTick size={28} className="mx-auto text-zinc-400" />
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    Nenhuma submissão oficial avaliada nesta arena ainda.
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Use Testar (Sem Ranquear) para validar seu código ou envie para entrar no pódio.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {leaderboard.map((entry, idx) => {
                    const allPassed =
                      entry.testsTotal > 0 && entry.testsPassed === entry.testsTotal && entry.score > 0;
                    const rankBadgeClass =
                      idx === 0
                        ? 'bg-[#EA580C] text-white'
                        : idx === 1
                        ? 'bg-zinc-700 text-white dark:bg-zinc-200 dark:text-zinc-950'
                        : idx === 2
                        ? 'bg-amber-700 text-white'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200';

                    return (
                      <div
                        key={entry.id}
                        className={`p-3.5 rounded-xl border transition-all duration-300 flex items-center justify-between gap-3 ${
                          idx === 0
                            ? 'border-[#EA580C]/55 bg-[#EA580C]/10'
                            : idx === 1
                            ? 'border-zinc-400/40 bg-zinc-500/5'
                            : 'liquid-surface'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${rankBadgeClass}`}
                          >
                            #{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-zinc-950 dark:text-white truncate flex items-center gap-1.5">
                              <span className="truncate">{entry.participantName}</span>
                              {allPassed ? (
                                <TickCircle size={14} variant="Bold" className="text-emerald-500 shrink-0" />
                              ) : (
                                <CloseCircle size={14} variant="Bold" className="text-amber-500 shrink-0" />
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                              <span>
                                {allPassed ? 'Aprovado' : 'Parcial'} {entry.testsPassed}/{entry.testsTotal}
                              </span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <Timer1 size={12} />
                                {entry.elapsedSeconds}s
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono text-base font-bold text-[#C2410C] dark:text-[#FB923C] tabular-nums">
                            {entry.score} pts
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                            C:{entry.correctnessPoints} Q:{entry.qualityPoints} E:{entry.efficiencyPoints}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Battle History */}
            <div className="liquid-surface rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Award size={17} className="text-[#EA580C]" />
                <h4 className="font-display text-sm font-semibold text-zinc-950 dark:text-white">
                  Histórico de Batalhas da Sala
                </h4>
              </div>
              {history.length === 0 ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  O histórico exibirá os vencedores assim que o professor encerrar a primeira rodada.
                </p>
              ) : (
                <div className="space-y-2">
                  {history.map((h, i) => (
                    <div
                      key={`${h.battleId}-${i}`}
                      className="flex items-center justify-between text-xs py-2 border-b last:border-b-0 border-zinc-200/70 dark:border-zinc-800"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {h.battleName}
                        </div>
                        <div className="text-zinc-500 dark:text-zinc-400">
                          Vencedor: {h.winnerName} · {h.participantsCount} competidor(es)
                        </div>
                      </div>
                      <span className="font-mono font-semibold text-[#C2410C] dark:text-[#FB923C] tabular-nums shrink-0">
                        {h.topScore} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </>
  );

  if (embedded) {
    return arenaContent;
  }

  return (
    <section className="py-16 lg:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">{arenaContent}</div>
    </section>
  );
}

