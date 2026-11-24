import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  PLAYGROUND_EXAMPLES,
  BATTLE_CHALLENGES,
  BENCHMARK_SUITES,
} from './src/data/rustLabsData.ts';
import {
  parseCargoTestOutput,
  computeBattleScore,
  computeBenchmarkStats,
} from './src/utils/battleScoring.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PROFESSOR_ACCESS_KEY = process.env.PROFESSOR_ACCESS_KEY || 'rust-prof-2026';
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.createHash('sha256').update(`rustlab-${PROFESSOR_ACCESS_KEY}`).digest('hex');

const PLAYGROUND_URL = 'https://play.rust-lang.org';

// In-memory rate limiter for Rust Playground proxy
const rateHits = new Map<string, number[]>();
function checkRateLimit(ip: string, maxPerMin = 36): boolean {
  const now = Date.now();
  const hits = (rateHits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= maxPerMin) {
    rateHits.set(ip, hits);
    return false;
  }
  hits.push(now);
  rateHits.set(ip, hits);
  return true;
}

// HMAC Cookie Helpers
function signSessionToken(payload: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const idx = token.lastIndexOf('.');
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq > -1) {
      const k = part.slice(0, eq).trim();
      const v = decodeURIComponent(part.slice(eq + 1).trim());
      out[k] = v;
    }
  }
  return out;
}

function isProfessorReq(req: http.IncomingMessage): boolean {
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies['rustlab_prof']);
}

// Version cache (15 min TTL)
let cachedVersions: { data: unknown; fetchedAt: number } | null = null;
async function fetchOfficialVersions() {
  const now = Date.now();
  if (cachedVersions && now - cachedVersions.fetchedAt < 15 * 60_000) {
    return cachedVersions.data;
  }
  const resp = await fetch(`${PLAYGROUND_URL}/meta/versions`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    throw new Error(`Rust Playground /meta/versions HTTP ${resp.status}`);
  }
  const data = await resp.json();
  cachedVersions = { data, fetchedAt: now };
  return data;
}

async function executeOnRustPlayground(payload: {
  channel: 'stable' | 'beta' | 'nightly';
  mode: 'debug' | 'release';
  edition?: string;
  crateType?: 'bin' | 'lib';
  tests?: boolean;
  code: string;
}) {
  const started = Date.now();
  const resp = await fetch(`${PLAYGROUND_URL}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      channel: payload.channel,
      mode: payload.mode,
      edition: payload.edition || '2021',
      crateType: payload.crateType || 'bin',
      tests: Boolean(payload.tests),
      code: payload.code,
      backtrace: false,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const compileAndRunMs = Date.now() - started;
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Playground HTTP ${resp.status}: ${errText.slice(0, 200)}`);
  }
  const json = (await resp.json()) as {
    success?: boolean;
    exitDetail?: string;
    stdout?: string;
    stderr?: string;
    error?: string;
  };
  return {
    success: Boolean(json.success),
    exitDetail: json.exitDetail || '',
    stdout: json.stdout || '',
    stderr: json.stderr || json.error || '',
    compileAndRunMs,
  };
}

// Classroom & Battle Server-Authoritative State
interface ParticipantInfo {
  id: string;
  name: string;
  role: 'professor' | 'student';
  connectedAt: string;
}

interface StudentSubmission {
  id: string;
  studentName: string;
  code: string;
  stdout: string;
  success: boolean;
  submittedAt: string;
}

interface BattleLeaderboardEntry {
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

interface BattleHistoryItem {
  battleId: string;
  battleName: string;
  winnerName: string;
  topScore: number;
  participantsCount: number;
  endedAt: string;
}

interface ClassroomRoom {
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
  participants: ParticipantInfo[];
  submissions: StudentSubmission[];
  battle: {
    status: 'idle' | 'active' | 'ended';
    activeBattleId: string;
    startedAt: string | null;
    endedAt: string | null;
    leaderboard: BattleLeaderboardEntry[];
    history: BattleHistoryItem[];
  };
}

const rooms = new Map<string, ClassroomRoom>();
const socketMeta = new Map<WebSocket, { roomCode: string; participantId: string; name: string; isProfessor: boolean }>();

function getOrCreateRoom(rawCode: string): ClassroomRoom {
  const roomCode = (rawCode || 'RUST-101').trim().toUpperCase().slice(0, 16) || 'RUST-101';
  const existing = rooms.get(roomCode);
  if (existing) return existing;

  const defaultEx = PLAYGROUND_EXAMPLES[5]; // Ownership example
  const created: ClassroomRoom = {
    roomCode,
    title: defaultEx.title,
    code: defaultEx.code,
    exercisePrompt: 'Observe a transferência de ownership de String e experimente usar borrowing (&) para manter a variável original válida.',
    solutionCode: `fn receber_referencia(nome: &String) {\n    println!("Empréstimo seguro: {}", nome);\n}\n\nfn main() {\n    let projeto = String::from("RustLab");\n    receber_referencia(&projeto);\n    println!("Dono original preservado: {}", projeto);\n}`,
    solutionVisible: false,
    editingLocked: false,
    spotlightChallengeId: null,
    lastUpdatedBy: 'Professor',
    updatedAt: new Date().toISOString(),
    participants: [],
    submissions: [],
    battle: {
      status: 'idle',
      activeBattleId: BATTLE_CHALLENGES[0].id,
      startedAt: null,
      endedAt: null,
      leaderboard: [],
      history: [],
    },
  };
  rooms.set(roomCode, created);
  return created;
}

function sanitizeRoomForClient(room: ClassroomRoom, isProf: boolean) {
  return {
    ...room,
    solutionCode: isProf || room.solutionVisible ? room.solutionCode : '',
  };
}

function broadcastRoom(roomCode: string) {
  const room = rooms.get(roomCode);
  if (!room) return;
  for (const [ws, meta] of socketMeta.entries()) {
    if (meta.roomCode === roomCode && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'room:state',
          payload: sanitizeRoomForClient(room, meta.isProfessor),
        })
      );
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  // Professor Auth Routes
  app.get('/api/professor/session', (req: Request, res: Response) => {
    res.json({ authenticated: isProfessorReq(req) });
  });

  app.post('/api/professor/login', (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const a = Buffer.from(passcode);
    const b = Buffer.from(PROFESSOR_ACCESS_KEY);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Chave de acesso do professor inválida.' });
      return;
    }
    const token = signSessionToken(`prof:${Date.now()}`);
    res.cookie('rustlab_prof', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 12,
      path: '/',
    });
    res.json({ authenticated: true });
  });

  app.post('/api/professor/logout', (_req: Request, res: Response) => {
    res.clearCookie('rustlab_prof', { path: '/' });
    res.json({ authenticated: false });
  });

  // Official Rust Toolchain Versions
  app.get('/api/rust/versions', async (_req: Request, res: Response) => {
    try {
      const versions = await fetchOfficialVersions();
      res.json({ ok: true, source: PLAYGROUND_URL, versions });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Falha ao consultar versões oficiais do Rust Playground.',
      });
    }
  });

  // Execute Rust Code in Isolated Official Sandbox
  app.post('/api/rust/execute', async (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Limite de execuções por minuto atingido. Aguarde alguns segundos.' });
      return;
    }
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    if (!code.trim() || code.length > 32_768) {
      res.status(400).json({ error: 'Código inválido ou excede 32KB.' });
      return;
    }
    const channel = ['stable', 'beta', 'nightly'].includes(req.body?.channel) ? req.body.channel : 'stable';
    const mode = req.body?.mode === 'release' ? 'release' : 'debug';
    const tests = Boolean(req.body?.tests);

    try {
      const result = await executeOnRustPlayground({
        channel,
        mode,
        edition: '2021',
        crateType: 'bin',
        tests,
        code,
      });
      res.json(result);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Erro ao comunicar com o sandbox de execução Rust.',
      });
    }
  });

  // Compile to MIR / LLVM-IR / ASM
  app.post('/api/rust/compile', async (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Limite de requisições atingido.' });
      return;
    }
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const target = ['mir', 'llvm-ir', 'asm'].includes(req.body?.target) ? req.body.target : 'mir';
    const channel = ['stable', 'beta', 'nightly'].includes(req.body?.channel) ? req.body.channel : 'stable';
    const mode = req.body?.mode === 'release' ? 'release' : 'debug';

    if (!code.trim() || code.length > 32_768) {
      res.status(400).json({ error: 'Código inválido.' });
      return;
    }

    try {
      const resp = await fetch(`${PLAYGROUND_URL}/compile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          mode,
          edition: '2021',
          crateType: 'bin',
          tests: false,
          code,
          target,
          demangleAssembly: 'demangling',
          assemblyFlavor: 'att',
          processAssembly: 'filter',
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const json = await resp.json();
      res.json(json);
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Erro ao compilar alvo.' });
    }
  });

  // Format with rustfmt
  app.post('/api/rust/format', async (req: Request, res: Response) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    if (!code.trim() || code.length > 32_768) {
      res.status(400).json({ error: 'Código inválido.' });
      return;
    }
    try {
      const resp = await fetch(`${PLAYGROUND_URL}/format`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, edition: '2021' }),
        signal: AbortSignal.timeout(10_000),
      });
      const json = await resp.json();
      res.json(json);
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Erro ao formatar com rustfmt.' });
    }
  });

  // Real Benchmark Arena Execution across official Rust channels
  app.post('/api/rust/benchmark', async (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(ip, 24)) {
      res.status(429).json({ error: 'Muitas execuções de benchmark seguidas. Aguarde um instante.' });
      return;
    }

    const suiteId = typeof req.body?.suiteId === 'string' ? req.body.suiteId : 'math';
    const suite = BENCHMARK_SUITES.find((s) => s.id === suiteId);
    if (!suite) {
      res.status(400).json({ error: 'Suíte de benchmark não encontrada.' });
      return;
    }

    const requestedChannels: ('stable' | 'beta' | 'nightly')[] = Array.isArray(req.body?.channels)
      ? req.body.channels.filter((c: string) => ['stable', 'beta', 'nightly'].includes(c))
      : ['stable'];
    const channels: ('stable' | 'beta' | 'nightly')[] =
      requestedChannels.length > 0 ? requestedChannels.slice(0, 3) : ['stable'];

    const mode: 'debug' | 'release' = req.body?.mode === 'debug' ? 'debug' : 'release';

    try {
      const versionsData = (await fetchOfficialVersions().catch(() => null)) as Record<
        string,
        { rustc?: { version?: string; hash?: string; date?: string } }
      > | null;

      const results = [];
      for (const channel of channels) {
        const exec = await executeOnRustPlayground({
          channel,
          mode,
          edition: '2021',
          crateType: 'bin',
          tests: false,
          code: suite.rustHarnessCode,
        });

        if (!exec.success) {
          results.push({
            channel,
            mode,
            success: false,
            error: exec.stderr || 'Falha na compilação do benchmark',
            compileAndRunMs: exec.compileAndRunMs,
          });
          continue;
        }

        const metaMatch = exec.stdout.match(/BENCH_META:os=([^;\n]+);arch=([^\n]+)/);
        const samplesMatch = exec.stdout.match(/BENCH_SAMPLES:\[([^\]]+)\]/);
        const rawSamples = samplesMatch
          ? samplesMatch[1]
              .split(',')
              .map((n) => Number(n.trim()))
              .filter((n) => Number.isFinite(n) && n > 0)
          : [];

        const stats = computeBenchmarkStats(rawSamples, suite.operationsPerSample);
        const rustcInfo = versionsData?.[channel]?.rustc;

        results.push({
          channel,
          mode,
          success: true,
          rustcVersion: rustcInfo?.version || channel,
          rustcDate: rustcInfo?.date || '',
          os: metaMatch ? metaMatch[1].trim() : 'linux',
          arch: metaMatch ? metaMatch[2].trim() : 'x86_64',
          compileAndRunMs: exec.compileAndRunMs,
          samplesNs: rawSamples,
          stats,
          ranAt: new Date().toISOString(),
        });
      }

      res.json({
        ok: true,
        suiteId: suite.id,
        suiteName: suite.name,
        operationsPerSample: suite.operationsPerSample,
        results,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Falha ao executar benchmark remoto.',
      });
    }
  });

  // Room state REST fallback & Battle submission endpoint
  app.get('/api/room/:code', (req: Request, res: Response) => {
    const room = getOrCreateRoom(req.params.code);
    res.json(sanitizeRoomForClient(room, isProfessorReq(req)));
  });

  app.post('/api/battle/submit', async (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(ip, 24)) {
      res.status(429).json({ error: 'Aguarde antes de enviar outra submissão.' });
      return;
    }

    const roomCode = typeof req.body?.roomCode === 'string' ? req.body.roomCode : 'RUST-101';
    const dryRun = Boolean(req.body?.dryRun);
    const rawParticipantName =
      typeof req.body?.participantName === 'string' ? req.body.participantName.trim().slice(0, 40) : '';
    const participantName = rawParticipantName || (dryRun ? 'Treino' : '');
    const battleId = typeof req.body?.battleId === 'string' ? req.body.battleId : '';
    const code = typeof req.body?.code === 'string' ? req.body.code : '';

    if (!participantName) {
      res.status(400).json({ error: 'Informe seu nome para entrar no ranking da batalha.' });
      return;
    }
    if (!code.trim() || code.length > 24_000) {
      res.status(400).json({ error: 'Código inválido.' });
      return;
    }

    const room = getOrCreateRoom(roomCode);
    const challenge = BATTLE_CHALLENGES.find((b) => b.id === battleId);
    if (!challenge) {
      res.status(400).json({ error: 'Desafio de batalha inválido.' });
      return;
    }
    if (!dryRun && room.battle.status === 'ended') {
      res.status(409).json({ error: 'Esta batalha já foi encerrada pelo professor.' });
      return;
    }

    // Wrap user code + server test harness and run `cargo test` equivalent on isolated playground
    const combinedCode = `${code}\n\n${challenge.testHarness}\nfn main() {}\n`;

    try {
      const exec = await executeOnRustPlayground({
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests: true,
        code: combinedCode,
      });

      const testResult = parseCargoTestOutput(exec.success, exec.stdout, exec.stderr);
      const startedMs = room.battle.startedAt ? Date.parse(room.battle.startedAt) : Date.now();
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedMs) / 1000));
      const breakdown = computeBattleScore({
        testResult,
        code,
        elapsedSeconds,
      });

      const entry: BattleLeaderboardEntry = {
        id: `${participantName.toLowerCase()}-${battleId}`,
        participantName,
        battleId,
        score: breakdown.totalScore,
        correctnessPoints: breakdown.correctnessPoints,
        qualityPoints: breakdown.qualityPoints,
        efficiencyPoints: breakdown.efficiencyPoints,
        speedBonusPoints: breakdown.speedBonusPoints,
        testsPassed: testResult.passed,
        testsTotal: testResult.total,
        elapsedSeconds,
        notes: breakdown.notes,
        submittedAt: new Date().toISOString(),
      };

      if (!dryRun) {
        // Replace or insert participant's best submission for this battle
        const existingIdx = room.battle.leaderboard.findIndex(
          (e) => e.participantName.toLowerCase() === participantName.toLowerCase() && e.battleId === battleId
        );
        if (existingIdx >= 0) {
          if (entry.score >= room.battle.leaderboard[existingIdx].score) {
            room.battle.leaderboard[existingIdx] = entry;
          }
        } else {
          room.battle.leaderboard.push(entry);
        }

        room.battle.leaderboard.sort((a, b) => b.score - a.score || a.elapsedSeconds - b.elapsedSeconds);
        broadcastRoom(room.roomCode);
      }

      res.json({
        ok: true,
        dryRun,
        entry,
        stdout: exec.stdout,
        stderr: exec.stderr,
        compileSuccess: testResult.compileSuccess,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Erro ao avaliar código na arena de testes.',
      });
    }
  });

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const server = http.createServer(app);

  // WebSocket Server attached to the same HTTP port 3000
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const isProf = isProfessorReq(req);

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as { type: string; payload?: Record<string, unknown> };
        const p = msg.payload || {};

        if (msg.type === 'room:join') {
          const roomCode = String(p.roomCode || 'RUST-101').trim().toUpperCase().slice(0, 16) || 'RUST-101';
          const name = String(p.name || (isProf ? 'Professor' : 'Aluno')).trim().slice(0, 40) || 'Participante';
          const participantId = String(p.participantId || crypto.randomUUID());

          // Remove from previous room if switching
          const prevMeta = socketMeta.get(ws);
          if (prevMeta) {
            const oldRoom = rooms.get(prevMeta.roomCode);
            if (oldRoom) {
              oldRoom.participants = oldRoom.participants.filter((u) => u.id !== prevMeta.participantId);
              broadcastRoom(oldRoom.roomCode);
            }
          }

          const room = getOrCreateRoom(roomCode);
          const role = isProf ? 'professor' : 'student';
          socketMeta.set(ws, { roomCode: room.roomCode, participantId, name, isProfessor: isProf });

          if (!room.participants.some((u) => u.id === participantId)) {
            room.participants.push({
              id: participantId,
              name,
              role,
              connectedAt: new Date().toISOString(),
            });
          }
          broadcastRoom(room.roomCode);
          return;
        }

        const meta = socketMeta.get(ws);
        if (!meta) return;
        const room = getOrCreateRoom(meta.roomCode);
        // Re-check cookie or meta privilege
        const canProf = meta.isProfessor;

        if (msg.type === 'room:push_code') {
          if (!canProf && room.editingLocked) {
            ws.send(JSON.stringify({ type: 'room:error', payload: { message: 'Edição compartilhada bloqueada pelo professor.' } }));
            return;
          }
          if (typeof p.code === 'string' && p.code.length <= 32_768) {
            room.code = p.code;
            if (canProf && typeof p.title === 'string') room.title = p.title;
            if (canProf && typeof p.exercisePrompt === 'string') room.exercisePrompt = p.exercisePrompt;
            if (canProf && typeof p.solutionCode === 'string') room.solutionCode = p.solutionCode;
            room.lastUpdatedBy = meta.name;
            room.updatedAt = new Date().toISOString();
            broadcastRoom(room.roomCode);
          }
          return;
        }

        if (msg.type === 'room:toggle_lock' && canProf) {
          room.editingLocked = Boolean(p.locked);
          room.updatedAt = new Date().toISOString();
          broadcastRoom(room.roomCode);
          return;
        }

        if (msg.type === 'room:toggle_solution' && canProf) {
          room.solutionVisible = Boolean(p.visible);
          room.updatedAt = new Date().toISOString();
          broadcastRoom(room.roomCode);
          return;
        }

        if (msg.type === 'room:spotlight_quiz' && canProf) {
          room.spotlightChallengeId = typeof p.challengeId === 'string' ? p.challengeId : null;
          room.updatedAt = new Date().toISOString();
          broadcastRoom(room.roomCode);
          return;
        }

        if (msg.type === 'room:student_submit') {
          const sub: StudentSubmission = {
            id: crypto.randomUUID(),
            studentName: meta.name,
            code: String(p.code || '').slice(0, 16_000),
            stdout: String(p.stdout || '').slice(0, 4000),
            success: Boolean(p.success),
            submittedAt: new Date().toISOString(),
          };
          room.submissions = [sub, ...room.submissions.filter((s) => s.studentName !== meta.name)].slice(0, 30);
          broadcastRoom(room.roomCode);
          return;
        }

        if (msg.type === 'battle:start' && canProf) {
          const battleId = String(p.battleId || BATTLE_CHALLENGES[0].id);
          if (BATTLE_CHALLENGES.some((b) => b.id === battleId)) {
            room.battle.status = 'active';
            room.battle.activeBattleId = battleId;
            room.battle.startedAt = new Date().toISOString();
            room.battle.endedAt = null;
            room.battle.leaderboard = [];
            broadcastRoom(room.roomCode);
          }
          return;
        }

        if (msg.type === 'battle:end' && canProf) {
          if (room.battle.status === 'active') {
            room.battle.status = 'ended';
            room.battle.endedAt = new Date().toISOString();
            const challenge = BATTLE_CHALLENGES.find((b) => b.id === room.battle.activeBattleId);
            const top = room.battle.leaderboard[0];
            if (challenge) {
              room.battle.history.unshift({
                battleId: challenge.id,
                battleName: `${challenge.number} — ${challenge.name}`,
                winnerName: top ? top.participantName : 'Sem submissões',
                topScore: top ? top.score : 0,
                participantsCount: room.battle.leaderboard.length,
                endedAt: room.battle.endedAt,
              });
              room.battle.history = room.battle.history.slice(0, 15);
            }
            broadcastRoom(room.roomCode);
          }
          return;
        }

        if (msg.type === 'battle:reset' && canProf) {
          room.battle.status = 'idle';
          room.battle.startedAt = null;
          room.battle.endedAt = null;
          room.battle.leaderboard = [];
          broadcastRoom(room.roomCode);
          return;
        }

        if (msg.type === 'room:reset' && canProf) {
          const ex = PLAYGROUND_EXAMPLES[0];
          room.title = ex.title;
          room.code = ex.code;
          room.exercisePrompt = '';
          room.solutionVisible = false;
          room.editingLocked = false;
          room.submissions = [];
          room.spotlightChallengeId = null;
          broadcastRoom(room.roomCode);
        }
      } catch {
        // Ignore malformed socket frames
      }
    });

    ws.on('close', () => {
      const meta = socketMeta.get(ws);
      if (meta) {
        socketMeta.delete(ws);
        const room = rooms.get(meta.roomCode);
        if (room) {
          room.participants = room.participants.filter((u) => u.id !== meta.participantId);
          broadcastRoom(room.roomCode);
        }
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[RustLab] Server listening on http://0.0.0.0:${PORT}`);
    console.log(`[RustLab] Professor authentication enabled via /api/professor/login`);
  });
}

startServer();
