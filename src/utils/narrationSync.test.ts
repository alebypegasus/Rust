import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectActiveNarrationCue,
  findLastBoundedMatchIndex,
  getSlideCues,
  highlightCueInTranscript,
  normalizeForMatching,
} from './narrationSync';
import { KEYNOTE_SLIDES } from '../data/keynoteSlides';

test('every keynote slide (10 total) has valid cues and valid codeLines bounds', () => {
  assert.equal(KEYNOTE_SLIDES.length, 10);
  for (const slide of KEYNOTE_SLIDES) {
    const cues = getSlideCues(slide.id);
    const totalLines = slide.code.split('\n').length;
    assert.ok(cues.length >= 3, `Expected >= 3 cues for slide ${slide.id}`);
    for (const cue of cues) {
      assert.ok(cue.chipLabel.length > 0 && cue.chipLabel.length <= 22, `chipLabel too long: ${cue.chipLabel}`);
      assert.ok(cue.term.length > 0);
      assert.ok(cue.simpleExplanation.length > 10);
      assert.ok(cue.keywords.length > 0);
      if (cue.codeLines) {
        for (const ln of cue.codeLines) {
          assert.ok(ln >= 1 && ln <= totalLines, `Invalid line ${ln} for slide ${slide.id} (max ${totalLines})`);
        }
      }
    }
  }
});

test('new slides (apps-famosos & codigo-velocidade) detect real-world apps and speed cues accurately', () => {
  const discordCue = detectActiveNarrationCue(
    'apps-famosos',
    'No Discord, migrar o serviço crítico de Go para Rust eliminou travadinhas periódicas.'
  );
  assert.equal(discordCue?.id, 'app-discord');
  assert.equal(discordCue?.visualCue, 'app:discord');

  const cfCue = detectActiveNarrationCue(
    'apps-famosos',
    'No Discord eliminou pausas; na Cloudflare o proxy Pingora reduziu setenta por cento de CPU.'
  );
  assert.equal(cfCue?.id, 'app-cloudflare');
  assert.equal(cfCue?.visualCue, 'app:cloudflare');

  const speedCue = detectActiveNarrationCue(
    'codigo-velocidade',
    'Rust chega a ser até quarenta vezes mais rápido que Python puro.'
  );
  assert.equal(speedCue?.id, 'velocidade-40x');
  assert.equal(speedCue?.visualCue, 'speed');

  const ramCue = detectActiveNarrationCue(
    'codigo-velocidade',
    'Uma API em Rust usa cerca de quinze megabytes de memória RAM contra mais de trezentos na JVM.'
  );
  assert.equal(ramCue?.id, 'ram-comparativo');
  assert.equal(ramCue?.visualCue, 'ram');
});

test('word boundary matching prevents false substring triggers (programa != ram, ferramenta != err, marco != arc)', () => {
  assert.equal(findLastBoundedMatchIndex('programa de computador', 'ram'), -1);
  assert.equal(findLastBoundedMatchIndex('ferramenta de encerrar', 'err'), -1);
  assert.equal(findLastBoundedMatchIndex('marco historico parcial', 'arc'), -1);
  assert.ok(findLastBoundedMatchIndex('usando arc e mutex', 'arc') >= 0);
  assert.ok(findLastBoundedMatchIndex('linguagens como c e c++', 'c++') >= 0);
});

test('detectActiveNarrationCue tracks concepts progressively across Slide 01 speech', () => {
  const cue1 = detectActiveNarrationCue(
    'abertura',
    'Durante décadas, linguagens como C e C++ entregavam velocidade máxima, mas deixavam brechas graves.'
  );
  assert.equal(cue1?.id, 'dilema-cpp');
  assert.equal(cue1?.visualCue, 'cpp');
  assert.equal(cue1?.codeLines, undefined);

  const cue2 = detectActiveNarrationCue(
    'abertura',
    'C e C++ entregavam velocidade máxima; já linguagens com Garbage Collector traziam segurança mas causavam pausas inesperadas.'
  );
  assert.equal(cue2?.id, 'garbage-collector');
  assert.equal(cue2?.visualCue, 'gc');

  const cue3 = detectActiveNarrationCue(
    'abertura',
    'C e C++... Garbage Collector... Rust nasceu para quebrar essa escolha impossível com segurança verificada ainda na compilação.'
  );
  assert.equal(cue3?.id, 'borrow-checker-intro');
  assert.equal(cue3?.visualCue, 'rust');
  assert.deepEqual(cue3?.codeLines, [2, 3]);
});

test('detectActiveNarrationCue handles accents and supports global Q&A fallback', () => {
  assert.equal(normalizeForMatching('Alocação Dinâmica'), 'alocacao dinamica');

  const qaCue = detectActiveNarrationCue(
    'abertura',
    'Para compartilhar estado entre threads com segurança usamos Arc e Mutex.',
    { allowGlobalFallback: true }
  );
  assert.equal(qaCue?.id, 'arc-mutex');

  const noFallback = detectActiveNarrationCue(
    'abertura',
    'Para compartilhar estado entre threads usamos Mutex.',
    { allowGlobalFallback: false }
  );
  assert.equal(noFallback, null);
});

test('highlightCueInTranscript highlights accented whole-word terms without corrupting text', () => {
  const cues = getSlideCues('ownership');
  const moveCue = cues.find((c) => c.id === 'semantica-move') ?? null;
  const original = 'Quando fazemos let b igual a, a posse é transferida para b.';
  const segments = highlightCueInTranscript(original, moveCue);

  assert.ok(segments.some((s) => s.highlighted && /let b/i.test(s.text)));
  assert.ok(segments.some((s) => s.highlighted && /transferida/i.test(s.text)));
  assert.equal(segments.map((s) => s.text).join(''), original);
});
