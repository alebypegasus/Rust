import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RUST_GLOSSARY, filterGlossaryTerms } from '../data/rustGlossary';
import { REAL_WORLD_APP_CASES } from '../data/realWorldAppsData';
import { CODE_COMPARISON_SCENARIOS, COMPARED_LANGUAGES } from '../data/codeComparisonData';
import {
  LANGUAGE_PERF_PROFILES,
  P99_LATENCY_SERIES,
  TAURI_VS_ELECTRON_METRICS,
  PRACTICAL_IMPACT_SCENARIOS,
  WHEN_TO_USE_RUST,
  WHEN_NOT_TO_USE_RUST,
} from '../data/speedComparisonData';

test('rustGlossary covers beginner + advanced concepts and filters without accents', () => {
  assert.ok(RUST_GLOSSARY.length >= 25);
  for (const term of RUST_GLOSSARY) {
    assert.ok(term.beginnerText.length > 20);
    assert.ok(term.everydayAnalogy.length > 10);
    assert.ok(term.advancedText.length > 20);
    assert.ok(term.miniExample.length > 5);
  }
  const gcMatches = filterGlossaryTerms('coletor de lixo', 'Todos');
  assert.ok(gcMatches.some((t) => t.id === 'garbage-collector'));

  const accentedMatches = filterGlossaryTerms('latencia p99', 'Compilação & Velocidade');
  assert.ok(accentedMatches.some((t) => t.id === 'latencia-p99'));
});

test('realWorldAppsData references existing local image assets and dual audience copy', () => {
  assert.equal(REAL_WORLD_APP_CASES.length, 6);
  const projectRoot = process.cwd();
  for (const item of REAL_WORLD_APP_CASES) {
    assert.ok(item.forBeginners.length > 30);
    assert.ok(item.forAdvanced.length > 30);
    assert.ok(item.sourceLabel.length > 5);
    const localPath = path.join(projectRoot, item.image.replace(/^\//, ''));
    assert.ok(fs.existsSync(localPath), `Missing image asset: ${localPath}`);
  }
});

test('codeComparisonData covers all 5 languages with valid highlightLines and runnable Rust code', () => {
  assert.equal(CODE_COMPARISON_SCENARIOS.length, 6);
  for (const sc of CODE_COMPARISON_SCENARIOS) {
    assert.match(sc.playgroundCode, /fn main\s*\(\)/);
    const rustTotal = sc.rust.code.split('\n').length;
    for (const ln of sc.rust.highlightLines) {
      assert.ok(ln >= 1 && ln <= rustTotal, `Invalid rust highlight line ${ln} in ${sc.id}`);
    }
    for (const lang of COMPARED_LANGUAGES) {
      const variant = sc.comparisons[lang.id];
      assert.ok(variant, `Missing ${lang.id} variant in ${sc.id}`);
      const total = variant.code.split('\n').length;
      for (const ln of variant.highlightLines) {
        assert.ok(ln >= 1 && ln <= total, `Invalid ${lang.id} highlight line ${ln} in ${sc.id}`);
      }
    }
  }
});

import {
  RUST_HISTORY_CHAPTERS,
  RUST_HISTORY_HERO_STATS,
  CODE_EVOLUTION_ERAS,
  RUST_ORIGINS_TRIVIA,
} from '../data/rustHistoryData';

test('rustHistoryData provides 9 historical chapters, 3 code eras, trivia, and existing images', () => {
  assert.equal(RUST_HISTORY_CHAPTERS.length, 9);
  assert.equal(RUST_HISTORY_HERO_STATS.length, 4);
  assert.equal(CODE_EVOLUTION_ERAS.length, 3);
  assert.equal(RUST_ORIGINS_TRIVIA.length, 3);

  const projectRoot = process.cwd();
  assert.ok(
    fs.existsSync(path.join(projectRoot, 'src/assets/images/rust_history_hero.jpg')),
    'Missing rust_history_hero.jpg'
  );
  for (const ch of RUST_HISTORY_CHAPTERS) {
    assert.ok(ch.beginnerStory.length > 40);
    assert.ok(ch.advancedStory.length > 40);
    if (ch.image) {
      const localPath = path.join(projectRoot, ch.image.replace(/^\//, ''));
      assert.ok(fs.existsSync(localPath), `Missing history chapter image: ${localPath}`);
    }
  }
});

test('speedComparisonData provides consistent profiles, p99 series, and honest decision rules', () => {
  assert.equal(LANGUAGE_PERF_PROFILES.length, 6);
  assert.equal(LANGUAGE_PERF_PROFILES[0].id, 'rust');
  assert.equal(P99_LATENCY_SERIES.length, 24);
  assert.ok(TAURI_VS_ELECTRON_METRICS.length >= 3);
  assert.ok(PRACTICAL_IMPACT_SCENARIOS.length >= 3);
  assert.ok(WHEN_TO_USE_RUST.length >= 3);
  assert.ok(WHEN_NOT_TO_USE_RUST.length >= 3);
});
