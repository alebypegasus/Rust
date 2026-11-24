import React, { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { rust } from '@codemirror/lang-rust';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  Play,
  Cpu,
  MagicStar,
  Trash,
  Refresh,
  Copy,
  Share,
  People,
  Lock1,
  Unlock,
  Eye,
  Send2,
  TickCircle,
  CloseCircle,
  CommandSquare,
} from 'iconsax-react';
import { PLAYGROUND_EXAMPLES } from '../data/rustLabsData';
import { useClassroom } from '../context/ClassroomContext';

export function ClassroomPlayground() {
  const {
    theme,
    isProfessor,
    roomCode,
    participantName,
    setParticipantName,
    wsConnected,
    roomState,
    joinRoom,
    sendWsEvent,
    playgroundDraft,
    setPlaygroundDraft,
    playgroundTitle,
    setPlaygroundTitle,
  } = useClassroom();

  const [mode, setMode] = useState<'student-personal' | 'room-sync'>('room-sync');
  const [channel, setChannel] = useState<'stable' | 'beta' | 'nightly'>('stable');
  const [buildMode, setBuildMode] = useState<'debug' | 'release'>('debug');

  const [roomInput, setRoomInput] = useState(roomCode);
  const [nameInput, setNameInput] = useState(participantName);
  const [selectedExampleId, setSelectedExampleId] = useState(PLAYGROUND_EXAMPLES[0].id);

  const [running, setRunning] = useState(false);
  const [formatting, setFormatting] = useState(false);
  const [compilingMir, setCompilingMir] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState('');
  const [consoleOutput, setConsoleOutput] = useState<{
    kind: 'idle' | 'run' | 'mir' | 'error';
    success: boolean;
    stdout: string;
    stderr: string;
    durationMs?: number;
  }>({
    kind: 'idle',
    success: true,
    stdout: '',
    stderr: '',
  });

  // Sync roomInput if roomCode changes externally
  useEffect(() => {
    setRoomInput(roomCode);
  }, [roomCode]);

  // Whenever classroom pushes new code in room-sync mode, reflect it
  const activeCode = mode === 'room-sync' && roomState ? roomState.code : playgroundDraft;
  const isEditingLocked =
    mode === 'room-sync' && Boolean(roomState?.editingLocked) && !isProfessor;

  const handleCodeChange = (value: string) => {
    if (isEditingLocked) return;
    if (mode === 'room-sync') {
      sendWsEvent('room:push_code', { code: value });
    } else {
      setPlaygroundDraft(value);
    }
  };

  const handleSelectExample = (exId: string) => {
    const ex = PLAYGROUND_EXAMPLES.find((e) => e.id === exId);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    if (mode === 'room-sync' && isProfessor) {
      sendWsEvent('room:push_code', { code: ex.code, title: ex.title });
    } else {
      setMode('student-personal');
      setPlaygroundDraft(ex.code);
      setPlaygroundTitle(ex.title);
    }
  };

  const handleRun = async () => {
    setRunning(true);
    try {
      const resp = await fetch('/api/rust/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: activeCode, channel, mode: buildMode }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setConsoleOutput({
          kind: 'error',
          success: false,
          stdout: '',
          stderr: data.error || 'Erro ao executar código Rust.',
        });
      } else {
        setConsoleOutput({
          kind: 'run',
          success: Boolean(data.success),
          stdout: data.stdout || '',
          stderr: data.stderr || '',
          durationMs: data.compileAndRunMs,
        });
      }
    } catch {
      setConsoleOutput({
        kind: 'error',
        success: false,
        stdout: '',
        stderr: 'Falha de rede ao contactar o executor Rust.',
      });
    } finally {
      setRunning(false);
    }
  };

  const handleCompileMir = async () => {
    setCompilingMir(true);
    try {
      const resp = await fetch('/api/rust/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: activeCode, channel, mode: buildMode, target: 'mir' }),
      });
      const data = await resp.json();
      setConsoleOutput({
        kind: 'mir',
        success: Boolean(data.success),
        stdout: data.code || '',
        stderr: data.stderr || data.error || '',
      });
    } catch {
      setConsoleOutput({
        kind: 'error',
        success: false,
        stdout: '',
        stderr: 'Falha ao gerar MIR.',
      });
    } finally {
      setCompilingMir(false);
    }
  };

  const handleFormat = async () => {
    if (isEditingLocked) return;
    setFormatting(true);
    try {
      const resp = await fetch('/api/rust/format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: activeCode }),
      });
      const data = await resp.json();
      if (data.success && typeof data.code === 'string') {
        handleCodeChange(data.code);
      }
    } finally {
      setFormatting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopiedMsg('Código copiado!');
      setTimeout(() => setCopiedMsg(''), 2000);
    } catch {
      setCopiedMsg('Copie manualmente do editor');
      setTimeout(() => setCopiedMsg(''), 2000);
    }
  };

  const handleShareRoom = async () => {
    const url = `${window.location.origin}/?sala=${encodeURIComponent(roomCode)}#playground`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMsg(`Link da sala ${roomCode} copiado!`);
      setTimeout(() => setCopiedMsg(''), 2500);
    } catch {
      setCopiedMsg(`Sala: ${roomCode}`);
      setTimeout(() => setCopiedMsg(''), 2500);
    }
  };

  const handleForkToPersonal = () => {
    setPlaygroundDraft(activeCode);
    setPlaygroundTitle(`Rascunho (${roomState?.title || roomCode})`);
    setMode('student-personal');
  };

  const handleSubmitToClass = () => {
    sendWsEvent('room:student_submit', {
      code: activeCode,
      stdout: consoleOutput.stdout,
      success: consoleOutput.success,
    });
    setCopiedMsg('Solução enviada para revisão do professor!');
    setTimeout(() => setCopiedMsg(''), 2500);
  };

  return (
    <section
      id="playground"
      className="py-16 lg:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-8">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-2">
              Laboratório Sincronizado em Tempo Real
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              RUST PLAYGROUND
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Escreva, formate com rustfmt, inspecione MIR e execute código Rust real em sandbox isolado, conectado à sala da turma por WebSocket.
            </p>
          </div>

          {/* Classroom Sync Connection Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setParticipantName(nameInput);
              joinRoom(roomInput, nameInput);
            }}
            className="liquid-glass rounded-2xl p-2.5 flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0 max-w-full"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium px-1.5 whitespace-nowrap">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  wsConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                aria-hidden="true"
              />
              <span className="text-zinc-700 dark:text-zinc-200">
                {wsConnected ? 'WebSocket ativo' : 'Reconectando'}
              </span>
              <span className="text-zinc-400">·</span>
              <People size={15} className="text-[#EA580C] shrink-0" />
              <span className="tabular-nums text-zinc-700 dark:text-zinc-200">
                {roomState?.participants.length ?? 1} online
              </span>
            </div>

            <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-0">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                aria-label="Código da sala da turma"
                placeholder="RUST-101"
                className="w-24 flex-1 sm:flex-initial px-2.5 py-1.5 rounded-xl liquid-surface font-mono text-xs text-zinc-900 dark:text-zinc-100 uppercase min-w-0"
              />
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                aria-label="Seu nome na turma"
                placeholder="Seu nome"
                className="w-28 flex-1 sm:flex-initial px-2.5 py-1.5 rounded-xl liquid-surface text-xs text-zinc-900 dark:text-zinc-100 min-w-0"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Entrar
              </button>
            </div>
          </form>
        </div>

        {/* Mode Switch & Classroom Banner */}
        <div className="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl liquid-surface">
              <button
                type="button"
                onClick={() => setMode('room-sync')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'room-sync'
                    ? 'bg-[#EA580C] text-white'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                Sala da Turma ({roomCode})
              </button>
              <button
                type="button"
                onClick={() => setMode('student-personal')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'student-personal'
                    ? 'bg-[#EA580C] text-white'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                Meu Ambiente Pessoal
              </button>
            </div>

            {mode === 'room-sync' && (
              <button
                type="button"
                onClick={handleForkToPersonal}
                className="px-3 py-1.5 rounded-xl liquid-surface text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-[#EA580C]/50"
              >
                Copiar para meu rascunho
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {roomState?.editingLocked && mode === 'room-sync' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300 font-medium">
                <Lock1 size={14} />
                <span>Edição da turma bloqueada pelo professor</span>
              </span>
            )}
            {copiedMsg && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-medium">
                <TickCircle size={14} variant="Bold" />
                <span>{copiedMsg}</span>
              </span>
            )}
          </div>
        </div>

        {/* Active Classroom Prompt & Revealed Solution */}
        {mode === 'room-sync' && roomState?.exercisePrompt && (
          <div className="mb-4 p-4 rounded-2xl liquid-surface flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C]">
                Atividade da Turma · {roomState.title} (atualizado por {roomState.lastUpdatedBy})
              </p>
              <p className="text-sm text-zinc-700 dark:text-zinc-200 mt-1">
                {roomState.exercisePrompt}
              </p>
            </div>
            {!isProfessor && (
              <button
                type="button"
                onClick={handleSubmitToClass}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Send2 size={15} />
                <span>Enviar solução para turma</span>
              </button>
            )}
          </div>
        )}

        {mode === 'room-sync' && roomState?.solutionVisible && roomState.solutionCode && (
          <div className="mb-4 p-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/8">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Eye size={15} />
                <span>Solução oficial compartilhada pelo professor</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPlaygroundDraft(roomState.solutionCode);
                  setMode('student-personal');
                }}
                className="text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] hover:underline"
              >
                Testar solução no rascunho
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-[#111318] text-zinc-200 font-mono text-xs overflow-x-auto">
              <code>{roomState.solutionCode}</code>
            </pre>
          </div>
        )}

        {/* Main Playground IDE Surface */}
        <div className="liquid-glass rounded-2xl overflow-hidden">
          {/* Toolbar */}
          <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
              <label htmlFor="playground-example-select" className="sr-only">
                Selecionar exemplo predefinido
              </label>
              <select
                id="playground-example-select"
                value={selectedExampleId}
                onChange={(e) => handleSelectExample(e.target.value)}
                className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 rounded-xl liquid-surface text-xs font-medium text-zinc-900 dark:text-zinc-100"
              >
                {PLAYGROUND_EXAMPLES.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.category} — {ex.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Canal do compilador Rust"
                value={channel}
                onChange={(e) => setChannel(e.target.value as 'stable' | 'beta' | 'nightly')}
                className="px-2.5 py-2 rounded-xl liquid-surface text-xs font-mono text-zinc-900 dark:text-zinc-100"
              >
                <option value="stable">stable</option>
                <option value="beta">beta</option>
                <option value="nightly">nightly</option>
              </select>

              <select
                aria-label="Perfil de compilação"
                value={buildMode}
                onChange={(e) => setBuildMode(e.target.value as 'debug' | 'release')}
                className="px-2.5 py-2 rounded-xl liquid-surface text-xs font-mono text-zinc-900 dark:text-zinc-100"
              >
                <option value="debug">debug</option>
                <option value="release">release</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRun}
                disabled={running}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors disabled:opacity-60"
              >
                <Play size={15} variant="Bold" />
                <span>{running ? 'Executando...' : 'Executar'}</span>
              </button>

              <button
                type="button"
                onClick={handleCompileMir}
                disabled={compilingMir}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#EA580C]/50 disabled:opacity-60"
              >
                <Cpu size={15} />
                <span>{compilingMir ? 'Compilando...' : 'Compilar MIR'}</span>
              </button>

              <button
                type="button"
                onClick={handleFormat}
                disabled={formatting || isEditingLocked}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-surface text-xs font-medium text-zinc-800 dark:text-zinc-200 disabled:opacity-50"
              >
                <MagicStar size={15} />
                <span>Formatar</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copiar código"
                className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200"
              >
                <Copy size={15} />
              </button>

              <button
                type="button"
                onClick={handleShareRoom}
                aria-label="Compartilhar link da sala"
                className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200"
              >
                <Share size={15} />
              </button>

              <button
                type="button"
                onClick={() => {
                  const ex = PLAYGROUND_EXAMPLES.find((e) => e.id === selectedExampleId) ?? PLAYGROUND_EXAMPLES[0];
                  handleCodeChange(ex.code);
                }}
                disabled={isEditingLocked}
                aria-label="Restaurar exemplo"
                title="Restaurar código do exemplo"
                className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
              >
                <Refresh size={15} />
              </button>

              <button
                type="button"
                onClick={() => handleCodeChange('fn main() {\n    \n}\n')}
                disabled={isEditingLocked}
                aria-label="Limpar editor"
                title="Limpar código"
                className="w-9 h-9 rounded-xl liquid-surface flex items-center justify-center text-zinc-700 dark:text-zinc-200 disabled:opacity-40"
              >
                <Trash size={15} />
              </button>
            </div>
          </div>

          {/* CodeMirror + Output Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 min-w-0 border-b lg:border-b-0 lg:border-r border-zinc-200/80 dark:border-white/10 min-h-[360px]">
              <div className="px-4 py-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 border-b border-zinc-200/60 dark:border-white/6 flex items-center justify-between gap-2">
                <span className="truncate">
                  main.rs · {mode === 'room-sync' ? `Sala ${roomCode}` : playgroundTitle}
                </span>
                <span className="shrink-0">{isEditingLocked ? 'Somente leitura' : 'Edição livre'}</span>
              </div>
              <CodeMirror
                value={activeCode}
                height="360px"
                extensions={[rust()]}
                theme={theme === 'dark' ? oneDark : 'light'}
                editable={!isEditingLocked}
                onChange={handleCodeChange}
                basicSetup={{
                  lineNumbers: true,
                  highlightActiveLineGutter: true,
                  autocompletion: true,
                  indentOnInput: true,
                }}
              />
            </div>

            {/* Output Console */}
            <div className="lg:col-span-5 min-w-0 bg-[#0E1015] text-zinc-200 flex flex-col min-h-[360px]">
              <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium text-zinc-300">
                  <CommandSquare size={15} className="text-[#FB923C]" />
                  <span>Console de Compilação e Execução</span>
                </div>
                {consoleOutput.durationMs !== undefined && (
                  <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                    {consoleOutput.durationMs} ms
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 overflow-y-auto rust-scroll font-mono text-xs space-y-3">
                {consoleOutput.kind === 'idle' && (
                  <p className="text-zinc-400 font-sans text-xs leading-relaxed">
                    Clique em <strong>Executar</strong> para compilar e rodar o código no sandbox oficial do Rust Playground (<code>play.rust-lang.org</code>), ou selecione <strong>Compilar MIR</strong> para inspecionar a representação intermediária.
                  </p>
                )}

                {consoleOutput.kind !== 'idle' && (
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-sans font-semibold ${
                      consoleOutput.success ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {consoleOutput.success ? (
                      <TickCircle size={15} variant="Bold" />
                    ) : (
                      <CloseCircle size={15} variant="Bold" />
                    )}
                    <span>
                      {consoleOutput.kind === 'mir'
                        ? 'Representação MIR gerada'
                        : consoleOutput.success
                        ? 'Execução concluída com código 0'
                        : 'Erro de compilação ou execução'}
                    </span>
                  </div>
                )}

                {consoleOutput.stdout && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                      {consoleOutput.kind === 'mir' ? 'MIR Output' : 'Stdout'}
                    </div>
                    <pre className="p-3 rounded-xl bg-black/40 border border-white/10 text-zinc-100 whitespace-pre-wrap break-words max-h-56 overflow-y-auto rust-scroll">
                      {consoleOutput.stdout}
                    </pre>
                  </div>
                )}

                {consoleOutput.stderr && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                      Diagnóstico rustc (Stderr)
                    </div>
                    <pre className="p-3 rounded-xl bg-black/40 border border-white/10 text-amber-200/90 whitespace-pre-wrap break-words max-h-48 overflow-y-auto rust-scroll">
                      {consoleOutput.stderr}
                    </pre>
                  </div>
                )}
              </div>

              {/* Professor Quick Inline Toggle inside Playground footer */}
              {isProfessor && (
                <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 bg-white/[0.03]">
                  <span className="text-[11px] text-zinc-400">Controles rápidos do professor:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        sendWsEvent('room:toggle_lock', { locked: !roomState?.editingLocked })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-zinc-100"
                    >
                      {roomState?.editingLocked ? <Unlock size={13} /> : <Lock1 size={13} />}
                      <span>{roomState?.editingLocked ? 'Liberar Edição' : 'Bloquear Turma'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendWsEvent('room:toggle_solution', { visible: !roomState?.solutionVisible })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-[11px] font-medium text-white"
                    >
                      <Eye size={13} />
                      <span>{roomState?.solutionVisible ? 'Ocultar Solução' : 'Mostrar Solução'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
