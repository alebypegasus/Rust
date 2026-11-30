import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { PLAYGROUND_EXAMPLES } from '../data/rustLabsData';

export type ThemeMode = 'light' | 'dark';
export type AudienceLevel = 'beginner' | 'advanced';

export interface RoomParticipant {
  id: string;
  name: string;
  role: 'professor' | 'student';
  connectedAt: string;
}

export interface RoomSubmission {
  id: string;
  studentName: string;
  code: string;
  stdout: string;
  success: boolean;
  submittedAt: string;
}

export interface BattleEntry {
  id: string;
  participantName: string;
  battleId: string;
  score: number;
  correctnessPoints: number;
  qualityPoints: number;
  efficiencyPoints: number;
  speedBonusPoints: number;
  testsPassed: number;
  testsTotal: number;
  elapsedSeconds: number;
  notes: string[];
  submittedAt: string;
}

export interface BattleHistoryEntry {
  battleId: string;
  battleName: string;
  winnerName: string;
  topScore: number;
  participantsCount: number;
  endedAt: string;
}

export interface RoomState {
  roomCode: string;
  title: string;
  code: string;
  exercisePrompt: string;
  solutionCode: string;
  solutionVisible: boolean;
  editingLocked: boolean;
  spotlightChallengeId: string | null;
  lastUpdatedBy: string;
  updatedAt: string;
  participants: RoomParticipant[];
  submissions: RoomSubmission[];
  battle: {
    status: 'idle' | 'active' | 'ended';
    activeBattleId: string;
    startedAt: string | null;
    endedAt: string | null;
    leaderboard: BattleEntry[];
    history: BattleHistoryEntry[];
  };
}

interface ClassroomContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  audienceLevel: AudienceLevel;
  setAudienceLevel: (level: AudienceLevel) => void;
  toggleAudienceLevel: () => void;
  glossaryOpen: boolean;
  setGlossaryOpen: (open: boolean) => void;
  glossaryQuery: string;
  setGlossaryQuery: (query: string) => void;
  openGlossaryWithTerm: (term?: string) => void;
  isProfessor: boolean;
  professorOpen: boolean;
  setProfessorOpen: (open: boolean) => void;
  loginProfessor: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  logoutProfessor: () => Promise<void>;
  roomCode: string;
  participantName: string;
  setParticipantName: (name: string) => void;
  wsConnected: boolean;
  roomState: RoomState | null;
  joinRoom: (newRoomCode: string, name?: string) => void;
  sendWsEvent: (type: string, payload?: Record<string, unknown>) => void;
  playgroundDraft: string;
  setPlaygroundDraft: (code: string) => void;
  playgroundTitle: string;
  setPlaygroundTitle: (title: string) => void;
  loadCodeInPlayground: (code: string, title: string) => void;
}

const ClassroomContext = createContext<ClassroomContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('rustlab-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'dark';
}

function getOrCreateClientId(): string {
  try {
    const existing = sessionStorage.getItem('rustlab-client-id');
    if (existing) return existing;
    const id = crypto.randomUUID ? crypto.randomUUID() : `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem('rustlab-client-id', id);
    return id;
  } catch {
    return `u-${Date.now()}`;
  }
}

function getInitialAudienceLevel(): AudienceLevel {
  try {
    const saved = localStorage.getItem('rustlab-audience-level');
    if (saved === 'beginner' || saved === 'advanced') return saved;
  } catch {
    // ignore
  }
  return 'beginner';
}

export function ClassroomProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [audienceLevel, setAudienceLevelState] = useState<AudienceLevel>(getInitialAudienceLevel);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [isProfessor, setIsProfessor] = useState(false);
  const [professorOpen, setProfessorOpen] = useState(false);

  const [roomCode, setRoomCode] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return (params.get('sala') || 'RUST-101').toUpperCase().slice(0, 16);
    } catch {
      return 'RUST-101';
    }
  });
  const [participantName, setParticipantName] = useState<string>(() => {
    try {
      return localStorage.getItem('rustlab-name') || 'Visitante';
    } catch {
      return 'Visitante';
    }
  });
  const [wsConnected, setWsConnected] = useState(false);
  const [roomState, setRoomState] = useState<RoomState | null>(null);

  const [playgroundDraft, setPlaygroundDraft] = useState<string>(PLAYGROUND_EXAMPLES[0].code);
  const [playgroundTitle, setPlaygroundTitle] = useState<string>(PLAYGROUND_EXAMPLES[0].title);

  const wsRef = useRef<WebSocket | null>(null);
  const clientIdRef = useRef<string>(getOrCreateClientId());
  const reconnectTimerRef = useRef<number | null>(null);
  const roomRef = useRef(roomCode);
  const nameRef = useRef(participantName);

  useEffect(() => {
    roomRef.current = roomCode;
  }, [roomCode]);

  useEffect(() => {
    nameRef.current = participantName;
    try {
      localStorage.setItem('rustlab-name', participantName);
    } catch {
      // ignore
    }
  }, [participantName]);

  // Apply theme class cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('rustlab-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Listen to OS color-scheme changes if user hasn't forced a choice? Keep smooth toggle
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setAudienceLevel = useCallback((level: AudienceLevel) => {
    setAudienceLevelState(level);
    try {
      localStorage.setItem('rustlab-audience-level', level);
    } catch {
      // ignore
    }
  }, []);

  const toggleAudienceLevel = useCallback(() => {
    setAudienceLevelState((prev) => {
      const next: AudienceLevel = prev === 'beginner' ? 'advanced' : 'beginner';
      try {
        localStorage.setItem('rustlab-audience-level', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const openGlossaryWithTerm = useCallback((term?: string) => {
    setGlossaryQuery(term ?? '');
    setGlossaryOpen(true);
  }, []);

  // Check professor session on mount
  useEffect(() => {
    fetch('/api/professor/session')
      .then((r) => r.json())
      .then((d) => setIsProfessor(Boolean(d.authenticated)))
      .catch(() => setIsProfessor(false));
  }, []);

  const connectWs = useCallback((targetRoom: string, targetName: string) => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close();
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsConnected(true);
      ws.send(
        JSON.stringify({
          type: 'room:join',
          payload: {
            roomCode: targetRoom,
            name: targetName,
            participantId: clientIdRef.current,
          },
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'room:state' && msg.payload) {
          setRoomState(msg.payload);
        }
      } catch {
        // ignore
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
      reconnectTimerRef.current = window.setTimeout(() => {
        connectWs(roomRef.current, nameRef.current);
      }, 2500);
    };
  }, []);

  useEffect(() => {
    connectWs(roomCode, participantName);
    return () => {
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connectWs]);

  const joinRoom = useCallback(
    (newCode: string, name?: string) => {
      const cleanCode = newCode.trim().toUpperCase().slice(0, 16) || 'RUST-101';
      const cleanName = (name ?? participantName).trim().slice(0, 40) || 'Visitante';
      setRoomCode(cleanCode);
      if (name !== undefined) setParticipantName(cleanName);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'room:join',
            payload: {
              roomCode: cleanCode,
              name: cleanName,
              participantId: clientIdRef.current,
            },
          })
        );
      } else {
        connectWs(cleanCode, cleanName);
      }
    },
    [connectWs, participantName]
  );

  const sendWsEvent = useCallback((type: string, payload: Record<string, unknown> = {}) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  const loginProfessor = useCallback(
    async (passcode: string) => {
      try {
        const resp = await fetch('/api/professor/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode }),
        });
        const data = await resp.json();
        if (!resp.ok || !data.authenticated) {
          return { ok: false, error: data.error || 'Chave inválida.' };
        }
        setIsProfessor(true);
        // Reconnect WS so server upgrades socket session with HttpOnly cookie
        connectWs(roomRef.current, 'Professor');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erro de comunicação com o servidor.' };
      }
    },
    [connectWs]
  );

  const logoutProfessor = useCallback(async () => {
    await fetch('/api/professor/logout', { method: 'POST' }).catch(() => {});
    setIsProfessor(false);
    connectWs(roomRef.current, nameRef.current);
  }, [connectWs]);

  const loadCodeInPlayground = useCallback((code: string, title: string) => {
    setPlaygroundDraft(code);
    setPlaygroundTitle(title);
    const el = document.getElementById('playground');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <ClassroomContext.Provider
      value={{
        theme,
        toggleTheme,
        audienceLevel,
        setAudienceLevel,
        toggleAudienceLevel,
        glossaryOpen,
        setGlossaryOpen,
        glossaryQuery,
        setGlossaryQuery,
        openGlossaryWithTerm,
        isProfessor,
        professorOpen,
        setProfessorOpen,
        loginProfessor,
        logoutProfessor,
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
        loadCodeInPlayground,
      }}
    >
      {children}
    </ClassroomContext.Provider>
  );
}

export function useClassroom() {
  const ctx = useContext(ClassroomContext);
  if (!ctx) throw new Error('useClassroom deve ser usado dentro de ClassroomProvider');
  return ctx;
}
