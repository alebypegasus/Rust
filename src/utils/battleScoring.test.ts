import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCargoTestOutput,
  computeBattleScore,
  computeBenchmarkStats,
  computeRadarPolygonPoints,
  formatElapsedClock,
} from './battleScoring';

test('parseCargoTestOutput extracts passed and failed counts accurately', () => {
  const out = `running 3 tests
test tests::case_one ... ok
test tests::case_two ... ok
test tests::case_three ... FAILED

test result: FAILED. 2 passed; 1 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s`;
  const parsed = parseCargoTestOutput(false, out, 'warning: unused variable');
  assert.equal(parsed.compileSuccess, true);
  assert.equal(parsed.passed, 2);
  assert.equal(parsed.failed, 1);
  assert.equal(parsed.total, 3);
  assert.equal(parsed.warningsCount, 1);
});

test('computeBattleScore rewards clean idiomatic passing code over fast sloppy code', () => {
  const cleanCode = `fn sum_evens(nums: &[i32]) -> i32 {
    nums.iter().filter(|&&n| n % 2 == 0).sum()
}`;
  const sloppyCode = `fn sum_evens(nums: &[i32]) -> i32 {
    let a = nums.to_vec().clone().clone();
    let x = Some(1).unwrap();
    a[0] + x
}`;

  const cleanResult = computeBattleScore({
    testResult: { compileSuccess: true, passed: 4, failed: 0, total: 4, warningsCount: 0 },
    code: cleanCode,
    elapsedSeconds: 180,
  });

  const sloppyResult = computeBattleScore({
    testResult: { compileSuccess: true, passed: 4, failed: 0, total: 4, warningsCount: 2 },
    code: sloppyCode,
    elapsedSeconds: 5,
  });

  assert.ok(
    cleanResult.totalScore > sloppyResult.totalScore,
    `Expected clean idiomatic code (${cleanResult.totalScore}) to outscore sloppy fast code (${sloppyResult.totalScore})`
  );
  assert.equal(cleanResult.correctnessPoints, 60);
});

test('computeBenchmarkStats calculates median, IQR and ops/sec deterministically', () => {
  const stats = computeBenchmarkStats([1200, 1000, 1100, 1400, 1300], 1000);
  assert.equal(stats.samplesCount, 5);
  assert.equal(stats.medianNs, 1200);
  assert.equal(stats.minNs, 1000);
  assert.equal(stats.maxNs, 1400);
  assert.equal(stats.iqrNs, 200);
  assert.ok(stats.opsPerSec > 800_000_000);
});

test('computeRadarPolygonPoints and formatElapsedClock return valid coordinates and clock strings', () => {
  const pts = computeRadarPolygonPoints([100, 50, 50, 50, 50], 150, 150, 100);
  assert.ok(pts.startsWith('150.0,50.0 '), `Expected top vertex at (150.0,50.0), got: ${pts}`);
  assert.equal(formatElapsedClock(0), '00:00');
  assert.equal(formatElapsedClock(125), '02:05');
});
