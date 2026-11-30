import {
  SLIDE_NARRATION_CUES,
  GLOBAL_RUST_CUES,
  type NarrationCue,
} from '../data/narrationSpotlights';

export function normalizeForMatching(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Finds the last whole-word / whole-phrase occurrence of `normKeyword` inside
 * `normalizedText`, preventing false substring matches like "ram" inside
 * "programa", "err" inside "ferramenta", or "arc" inside "marco".
 */
export function findLastBoundedMatchIndex(normalizedText: string, normKeyword: string): number {
  const kw = normKeyword.trim();
  if (!kw) return -1;

  const startsAlphaNum = /^[a-z0-9]/.test(kw);
  const endsAlphaNum = /[a-z0-9]$/.test(kw);
  const pattern = `${startsAlphaNum ? '(?<![a-z0-9])' : ''}${escapeRegExp(kw)}${
    endsAlphaNum ? '(?![a-z0-9])' : ''
  }`;

  const regex = new RegExp(pattern, 'g');
  let lastIdx = -1;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(normalizedText)) !== null) {
    lastIdx = match.index;
  }
  return lastIdx;
}

/**
 * Finds the most recently mentioned NarrationCue in a streaming live transcript.
 * Prioritizes cues belonging to the active slide, and optionally falls back to
 * the global Rust glossary during Live Q&A.
 */
export function detectActiveNarrationCue(
  slideId: string,
  transcript: string,
  options?: { allowGlobalFallback?: boolean }
): NarrationCue | null {
  const clean = transcript.trim();
  if (!clean) return null;

  const normalized = normalizeForMatching(clean);
  const slideCues = SLIDE_NARRATION_CUES[slideId] ?? [];

  const findLatestMatch = (
    cues: NarrationCue[]
  ): { cue: NarrationCue; pos: number; kwLen: number } | null => {
    let best: { cue: NarrationCue; pos: number; kwLen: number } | null = null;

    for (const cue of cues) {
      for (const kw of cue.keywords) {
        const normKw = normalizeForMatching(kw);
        if (!normKw) continue;
        const pos = findLastBoundedMatchIndex(normalized, normKw);
        if (pos === -1) continue;

        if (!best || pos > best.pos || (pos === best.pos && normKw.length > best.kwLen)) {
          best = { cue, pos, kwLen: normKw.length };
        }
      }
    }

    return best;
  };

  const slideMatch = findLatestMatch(slideCues);
  if (slideMatch) return slideMatch.cue;

  if (options?.allowGlobalFallback) {
    const globalMatch = findLatestMatch(GLOBAL_RUST_CUES);
    if (globalMatch) return globalMatch.cue;
  }

  return null;
}

export function getSlideCues(slideId: string): NarrationCue[] {
  return SLIDE_NARRATION_CUES[slideId] ?? [];
}

export interface TranscriptSegment {
  text: string;
  highlighted: boolean;
}

/**
 * Splits a live transcript into plain and highlighted segments matching
 * whole-word keywords of the currently active NarrationCue (accent-insensitive).
 */
export function highlightCueInTranscript(
  transcript: string,
  cue: NarrationCue | null
): TranscriptSegment[] {
  if (!transcript) return [];
  if (!cue || cue.keywords.length === 0) {
    return [{ text: transcript, highlighted: false }];
  }

  // Build accent-normalized index map back to original characters (1:1 for Latin text)
  const normChars: string[] = [];
  const origIndices: number[] = [];
  for (let i = 0; i < transcript.length; i++) {
    const stripped = transcript[i]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    for (let j = 0; j < stripped.length; j++) {
      normChars.push(stripped[j]);
      origIndices.push(i);
    }
  }
  const normalized = normChars.join('');

  const ranges: Array<[number, number]> = [];
  const sortedKws = [...cue.keywords]
    .map((k) => normalizeForMatching(k).trim())
    .filter((k) => k.length >= 2)
    .sort((a, b) => b.length - a.length);

  for (const kw of sortedKws) {
    const startsAlphaNum = /^[a-z0-9]/.test(kw);
    const endsAlphaNum = /[a-z0-9]$/.test(kw);
    const pattern = `${startsAlphaNum ? '(?<![a-z0-9])' : ''}${escapeRegExp(kw)}${
      endsAlphaNum ? '(?![a-z0-9])' : ''
    }`;
    const regex = new RegExp(pattern, 'g');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(normalized)) !== null) {
      const origStart = origIndices[match.index];
      const endNormIdx = match.index + match[0].length - 1;
      const origEnd = (origIndices[endNormIdx] ?? origStart) + 1;
      ranges.push([origStart, origEnd]);
    }
  }

  if (ranges.length === 0) {
    return [{ text: transcript, highlighted: false }];
  }

  // Merge overlapping ranges
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: Array<[number, number]> = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const last = merged[merged.length - 1];
    if (ranges[i][0] <= last[1]) {
      last[1] = Math.max(last[1], ranges[i][1]);
    } else {
      merged.push(ranges[i]);
    }
  }

  const segments: TranscriptSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: transcript.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: transcript.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < transcript.length) {
    segments.push({ text: transcript.slice(cursor), highlighted: false });
  }

  return segments;
}
