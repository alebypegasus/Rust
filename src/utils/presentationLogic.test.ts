import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSlideIndex,
  computePresentationProgress,
  buildSlideNarrationPrompt,
  decodePcm16Base64ToFloat32,
  encodeFloat32ToPcm16Base64,
  computeNextChunkStartTime,
} from './presentationLogic';

test('clampSlideIndex keeps slide index safely within bounds', () => {
  assert.equal(clampSlideIndex(-3, 8), 0);
  assert.equal(clampSlideIndex(0, 8), 0);
  assert.equal(clampSlideIndex(4, 8), 4);
  assert.equal(clampSlideIndex(99, 8), 7);
  assert.equal(clampSlideIndex(2, 0), 0);
});

test('computePresentationProgress calculates rounded slide completion percentage', () => {
  assert.equal(computePresentationProgress(0, 8), 13);
  assert.equal(computePresentationProgress(3, 8), 50);
  assert.equal(computePresentationProgress(7, 8), 100);
  assert.equal(computePresentationProgress(0, 0), 0);
});

test('buildSlideNarrationPrompt includes slide metadata and closing call-to-action on last slide', () => {
  const slide = {
    title: 'Ownership na Prática',
    subtitle: 'Um dono por vez',
    narrationScript: 'Cada valor em Rust tem exatamente um proprietário.',
    analogyText: 'É como a chave única de um cofre.',
  };

  const midPrompt = buildSlideNarrationPrompt(slide, 4, 8);
  assert.match(midPrompt, /Slide 4 de 8/);
  assert.match(midPrompt, /Ownership na Prática/);
  assert.match(midPrompt, /próximo slide/i);

  const lastPrompt = buildSlideNarrationPrompt(slide, 8, 8);
  assert.match(lastPrompt, /Slide 8 de 8/);
  assert.match(lastPrompt, /RustLab/);
});

test('PCM 16-bit LE encode and decode round-trips normalized audio samples accurately', () => {
  const original = new Float32Array([0, 0.5, -0.5, 0.99, -1]);
  const b64 = encodeFloat32ToPcm16Base64(original);
  const decoded = decodePcm16Base64ToFloat32(b64);

  assert.equal(decoded.length, original.length);
  for (let i = 0; i < original.length; i++) {
    assert.ok(
      Math.abs(decoded[i] - original[i]) < 0.001,
      `Sample ${i} drifted: got ${decoded[i]}, expected ${original[i]}`
    );
  }
});

test('computeNextChunkStartTime schedules gapless playback without overlapping past current time', () => {
  const first = computeNextChunkStartTime(1.0, 0, 0.2, 0.025);
  assert.ok(Math.abs(first.startAt - 1.025) < 1e-6);
  assert.ok(Math.abs(first.nextAfter - 1.225) < 1e-6);

  // Next chunk arrives while first is still playing -> chains seamlessly
  const second = computeNextChunkStartTime(1.05, first.nextAfter, 0.2, 0.025);
  assert.ok(Math.abs(second.startAt - 1.225) < 1e-6);
  assert.ok(Math.abs(second.nextAfter - 1.425) < 1e-6);
});
