import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RUST_SPRING } from './MotionReveal';
import {
  CloseSquare,
  Lock1,
  Unlock,
  Key,
  LogoutCurve,
  Play,
  Eye,
  EyeSlash,
  People,
  Cup,
  Refresh,
  Star1,
  Send2,
  TickCircle,
} from 'iconsax-react';
import { useClassroom } from '../context/ClassroomContext';
import { PLAYGROUND_EXAMPLES, BATTLE_CHALLENGES, QUICK_CHALLENGES } from '../data/rustLabsData';

export function ProfessorDrawer() {
  const {
    isProfessor,
    professorOpen,
    setProfessorOpen,
    loginProfessor,
    logoutProfessor,
    roomCode,
    joinRoom,
    roomState,
    sendWsEvent,
  } = useClassroom();

  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [customTitle, setCustomTitle] = useState('Exercício guiado em aula');
  const [customPrompt, setCustomPrompt] = useState(
    'Altere o exemplo para evitar o move usando referência (&) e imprima ambas as variáveis.'
  );
  const [selectedExampleId, setSelectedExampleId] = useState(PLAYGROUND_EXAMPLES[5].id);
  const [selectedBattleId, setSelectedBattleId] = useState(BATTLE_CHALLENGES[0].id);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError('');
    const res = await loginProfessor(passcode);
    setLoggingIn(false);
    if (!res.ok) {
      setAuthError(res.error || 'Falha de autenticação.');
    } else {
      setPasscode('');
    }
  };

  const notify = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 2500);
  };

  const handlePushExample = () => {
    const ex = PLAYGROUND_EXAMPLES.find((e) => e.id === selectedExampleId);
    if (!ex) return;
    sendWsEvent('room:push_code', {
      code: ex.code,
      title: customTitle.trim() || ex.title,
      exercisePrompt: customPrompt,
    });
    notify(`Exemplo "${ex.title}" publicado na sala ${roomCode}.`);
  };

  return (
    <AnimatePresence>
      {professorOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setProfessorOpen(false);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Controle do Professor"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={RUST_SPRING}
            className="w-full max-w-md h-full liquid-glass border-l border-zinc-200 dark:border-white/10 p-6 overflow-y-auto rust-scroll flex flex-col justify-between gap-6"
          >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              {isProfessor ? (
                <Unlock size={20} className="text-[#EA580C]" variant="Bold" />
              ) : (
                <Lock1 size={20} className="text-zinc-500" />
              )}
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                  Modo Professor
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Controle ao vivo da sala {roomCode}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setProfessorOpen(false)}
              aria-label="Fechar painel do professor"
              className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200"
            >
              <CloseSquare size={18} />
            </button>
          </div>

          {!isProfessor ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Autentique-se via servidor para controlar a edição da turma, revelar soluções, projetar desafios e iniciar rodadas de Rust Battle.
              </p>

              <div>
                <label
                  htmlFor="prof-passcode"
                  className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5"
                >
                  Chave de acesso do professor
                </label>
                <div className="relative">
                  <Key
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    id="prof-passcode"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Informe a chave configurada no servidor"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-surface text-sm text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              {authError && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">{authError}</p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {loggingIn ? 'Validando no servidor...' : 'Desbloquear Controles'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {feedbackMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <TickCircle size={15} variant="Bold" />
                  <span>{feedbackMsg}</span>
                </div>
              )}

              {/* Room & Students Status */}
              <div className="p-4 rounded-2xl liquid-surface space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-zinc-900 dark:text-zinc-100">
                    <People size={15} className="text-[#EA580C]" />
                    Participantes conectados ({roomState?.participants.length ?? 0})
                  </span>
                  <button
                    type="button"
                    onClick={() => joinRoom(roomCode, 'Professor')}
                    className="text-[#C2410C] dark:text-[#FB923C] hover:underline"
                  >
                    Ressincronizar
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(roomState?.participants ?? []).map((p) => (
                    <span
                      key={p.id}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                    >
                      {p.name} ({p.role})
                    </span>
                  ))}
                </div>
              </div>

              {/* Classroom Playground Controls */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Playground da Turma
                </h3>

                <select
                  aria-label="Exemplo para enviar à turma"
                  value={selectedExampleId}
                  onChange={(e) => setSelectedExampleId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl liquid-surface text-xs text-zinc-900 dark:text-zinc-100"
                >
                  {PLAYGROUND_EXAMPLES.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.category} — {ex.title}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Título da atividade"
                  className="w-full px-3 py-2 rounded-xl liquid-surface text-xs text-zinc-900 dark:text-zinc-100"
                />

                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={2}
                  placeholder="Instrução para os alunos..."
                  className="w-full px-3 py-2 rounded-xl liquid-surface text-xs text-zinc-900 dark:text-zinc-100"
                />

                <button
                  type="button"
                  onClick={handlePushExample}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold"
                >
                  <Send2 size={14} />
                  <span>Compartilhar no Playground da Turma</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sendWsEvent('room:toggle_lock', { locked: !roomState?.editingLocked });
                      notify(roomState?.editingLocked ? 'Edição liberada.' : 'Edição bloqueada.');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-100"
                  >
                    {roomState?.editingLocked ? <Unlock size={14} /> : <Lock1 size={14} />}
                    <span>{roomState?.editingLocked ? 'Liberar Edição' : 'Bloquear Alunos'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sendWsEvent('room:toggle_solution', { visible: !roomState?.solutionVisible });
                      notify(roomState?.solutionVisible ? 'Solução oculta.' : 'Solução revelada.');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-100"
                  >
                    {roomState?.solutionVisible ? <EyeSlash size={14} /> : <Eye size={14} />}
                    <span>{roomState?.solutionVisible ? 'Ocultar Solução' : 'Mostrar Solução'}</span>
                  </button>
                </div>
              </div>

              {/* Rust Battle Controls */}
              <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Cup size={14} className="text-[#EA580C]" />
                  <span>Controle do Rust Battle</span>
                </h3>

                <select
                  aria-label="Selecionar desafio do Rust Battle"
                  value={selectedBattleId}
                  onChange={(e) => setSelectedBattleId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl liquid-surface text-xs text-zinc-900 dark:text-zinc-100"
                >
                  {BATTLE_CHALLENGES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.number} — {b.name} ({b.difficulty})
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sendWsEvent('battle:start', { battleId: selectedBattleId });
                      notify('Rust Battle iniciada!');
                    }}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold"
                  >
                    <Play size={13} variant="Bold" />
                    <span>Iniciar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sendWsEvent('battle:end');
                      notify('Batalha encerrada e salva no histórico.');
                    }}
                    className="py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold"
                  >
                    Encerrar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sendWsEvent('battle:reset');
                      notify('Ranking zerado.');
                    }}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl liquid-surface text-xs font-semibold text-zinc-800 dark:text-zinc-100"
                  >
                    <Refresh size={13} />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Challenge Spotlight */}
              <div className="space-y-2.5 pt-4 border-t border-zinc-200 dark:border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Star1 size={14} className="text-[#EA580C]" />
                  <span>Destacar Desafio em Sala</span>
                </h3>
                <select
                  aria-label="Selecionar desafio para destacar na página dos alunos"
                  value={roomState?.spotlightChallengeId || ''}
                  onChange={(e) => {
                    sendWsEvent('room:spotlight_quiz', { challengeId: e.target.value || null });
                    notify('Desafio destacado atualizado.');
                  }}
                  className="w-full px-3 py-2 rounded-xl liquid-surface text-xs text-zinc-900 dark:text-zinc-100"
                >
                  <option value="">Nenhum desafio em destaque</option>
                  {QUICK_CHALLENGES.map((qc) => (
                    <option key={qc.id} value={qc.id}>
                      {qc.title} ({qc.level})
                    </option>
                  ))}
                </select>
              </div>

              {/* Student Playground Submissions */}
              {(roomState?.submissions.length ?? 0) > 0 && (
                <div className="space-y-2 pt-4 border-t border-zinc-200 dark:border-white/10">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Envios dos Alunos ({roomState?.submissions.length})
                  </h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto rust-scroll">
                    {roomState?.submissions.map((sub) => (
                      <div key={sub.id} className="p-2.5 rounded-xl liquid-surface text-xs">
                        <div className="flex justify-between font-semibold text-zinc-900 dark:text-zinc-100">
                          <span>{sub.studentName}</span>
                          <span className={sub.success ? 'text-emerald-500' : 'text-amber-500'}>
                            {sub.success ? 'Compilou' : 'Verificar'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            sendWsEvent('room:push_code', {
                              code: sub.code,
                              title: `Solução de ${sub.studentName}`,
                            })
                          }
                          className="text-[11px] text-[#C2410C] dark:text-[#FB923C] hover:underline mt-1"
                        >
                          Projetar no Playground da Turma
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {isProfessor && (
          <div className="pt-4 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                sendWsEvent('room:reset');
                notify('Sala reiniciada.');
              }}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Reiniciar Atividade
            </button>
            <button
              type="button"
              onClick={logoutProfessor}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-semibold text-red-600 dark:text-red-400"
            >
              <LogoutCurve size={14} />
              <span>Sair do Modo Professor</span>
            </button>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
