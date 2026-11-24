export interface CargoTestResult {
  compileSuccess: boolean;
  passed: number;
  failed: number;
  total: number;
  warningsCount: number;
}

export interface BattleScoreBreakdown {
  totalScore: number;
  correctnessPoints: number;
  qualityPoints: number;
  efficiencyPoints: number;
  speedBonusPoints: number;
  notes: string[];
}

export interface BenchmarkStats {
  samplesCount: number;
  medianNs: number;
  minNs: number;
  maxNs: number;
  meanNs: number;
  iqrNs: number;
  opsPerSec: number;
}

/**
 * Parses stdout/stderr from `rustc --test` / `cargo test` executed via Rust Playground.
 */
export function parseCargoTestOutput(
  success: boolean,
  stdout: string,
  stderr: string
): CargoTestResult {
  const warningsCount = (stderr.match(/\bwarning:/g) ?? []).length;

  if (!success && !stdout.includes('test result:')) {
    return {
      compileSuccess: false,
      passed: 0,
      failed: 1,
      total: 1,
      warningsCount,
    };
  }

  const summaryMatch = stdout.match(
    /test result:\s*(?:ok|FAILED)\.\s*(\d+)\s*passed;\s*(\d+)\s*failed;/i
  );

  if (summaryMatch) {
    const passed = Number(summaryMatch[1]);
    const failed = Number(summaryMatch[2]);
    return {
      compileSuccess: true,
      passed,
      failed,
      total: Math.max(passed + failed, 1),
      warningsCount,
    };
  }

  // Fallback for single binary execution without #[test]
  return {
    compileSuccess: success,
    passed: success ? 1 : 0,
    failed: success ? 0 : 1,
    total: 1,
    warningsCount,
  };
}

/**
 * Multi-factor Rust Battle scorer:
 * - Corretude & Testes aprovados: up to 60 pts
 * - Qualidade idiomática (zero warnings, sem unwrap()/clone() excessivos, clareza): up to 25 pts
 * - Eficiência / uso idiomático (iteradores, borrowing, sem alocações supérfluas): up to 15 pts
 * - Tempo de resolução (critério estritamente secundário): up to 5 pts
 */
export function computeBattleScore(params: {
  testResult: CargoTestResult;
  code: string;
  elapsedSeconds: number;
  expectedMaxLines?: number;
}): BattleScoreBreakdown {
  const { testResult, code, elapsedSeconds, expectedMaxLines = 45 } = params;
  const notes: string[] = [];

  if (!testResult.compileSuccess) {
    return {
      totalScore: 0,
      correctnessPoints: 0,
      qualityPoints: 0,
      efficiencyPoints: 0,
      speedBonusPoints: 0,
      notes: ['Código não compilou no rustc.'],
    };
  }

  const passRatio = testResult.total > 0 ? testResult.passed / testResult.total : 0;
  const correctnessPoints = Math.round(passRatio * 60);
  if (passRatio === 1) {
    notes.push('Todos os testes unitários passaram.');
  } else {
    notes.push(`${testResult.passed}/${testResult.total} testes aprovados.`);
  }

  // Quality score (25 pts max)
  let qualityPoints = 25;
  if (testResult.warningsCount > 0) {
    const penalty = Math.min(10, testResult.warningsCount * 4);
    qualityPoints -= penalty;
    notes.push(`${testResult.warningsCount} warning(s) do compilador (-${penalty} pts).`);
  }
  const unwrapCount = (code.match(/\.unwrap\(\)/g) ?? []).length;
  if (unwrapCount > 0) {
    const penalty = Math.min(8, unwrapCount * 4);
    qualityPoints -= penalty;
    notes.push(`Uso de .unwrap() detectado (-${penalty} pts). Prefira match, ? ou unwrap_or.`);
  }
  if (/\bunsafe\b/.test(code)) {
    qualityPoints -= 6;
    notes.push('Bloco unsafe penalizado em desafio seguro (-6 pts).');
  }
  qualityPoints = Math.max(0, Math.round(qualityPoints * passRatio));

  // Efficiency score (15 pts max)
  let efficiencyPoints = 12;
  const cloneCount = (code.match(/\.clone\(\)/g) ?? []).length;
  if (cloneCount > 1) {
    const penalty = Math.min(6, (cloneCount - 1) * 3);
    efficiencyPoints -= penalty;
    notes.push(`${cloneCount} chamadas .clone() (-${penalty} pts).`);
  }
  if (/\.iter\(\)|\.into_iter\(\)|\.map\(|\.filter\(|\.fold\(|\.sum\(/.test(code)) {
    efficiencyPoints = Math.min(15, efficiencyPoints + 3);
    notes.push('Uso de iteradores zero-cost (+3 pts).');
  }
  const codeLines = code
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('//')).length;
  if (codeLines > expectedMaxLines) {
    efficiencyPoints = Math.max(4, efficiencyPoints - 2);
  }
  efficiencyPoints = Math.max(0, Math.round(efficiencyPoints * passRatio));

  // Speed bonus is strictly secondary (max 5 pts, only when 100% correct)
  const speedBonusPoints =
    passRatio === 1 ? Math.max(1, Math.min(5, Math.round(5 - Math.min(elapsedSeconds, 600) / 150))) : 0;

  const totalScore = correctnessPoints + qualityPoints + efficiencyPoints + speedBonusPoints;

  return {
    totalScore,
    correctnessPoints,
    qualityPoints,
    efficiencyPoints,
    speedBonusPoints,
    notes,
  };
}

/**
 * Computes statistical dispersion metrics from raw nanosecond execution samples.
 */
export function computeBenchmarkStats(samplesNs: number[], operationsPerSample = 1): BenchmarkStats {
  const valid = samplesNs.filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  if (valid.length === 0) {
    return {
      samplesCount: 0,
      medianNs: 0,
      minNs: 0,
      maxNs: 0,
      meanNs: 0,
      iqrNs: 0,
      opsPerSec: 0,
    };
  }

  const mid = Math.floor(valid.length / 2);
  const medianNs =
    valid.length % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid];

  const q1 = valid[Math.floor((valid.length - 1) * 0.25)];
  const q3 = valid[Math.floor((valid.length - 1) * 0.75)];
  const iqrNs = Math.max(0, q3 - q1);

  const sum = valid.reduce((acc, v) => acc + v, 0);
  const meanNs = sum / valid.length;
  const opsPerSec = medianNs > 0 ? (operationsPerSample * 1_000_000_000) / medianNs : 0;

  return {
    samplesCount: valid.length,
    medianNs: Math.round(medianNs),
    minNs: Math.round(valid[0]),
    maxNs: Math.round(valid[valid.length - 1]),
    meanNs: Math.round(meanNs),
    iqrNs: Math.round(iqrNs),
    opsPerSec: Math.round(opsPerSec),
  };
}

/**
 * Computes SVG polygon points string for a 5-axis radar chart centered at (cx, cy).
 */
export function computeRadarPolygonPoints(
  values: number[],
  cx: number,
  cy: number,
  radius: number
): string {
  const count = Math.max(values.length, 1);
  return values
    .map((val, idx) => {
      const clamped = Math.max(0, Math.min(100, val)) / 100;
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius * clamped;
      const y = cy + Math.sin(angle) * radius * clamped;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Formats seconds into mm:ss for live competition timers.
 */
export function formatElapsedClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
