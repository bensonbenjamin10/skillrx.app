import type { Span } from '@skillrx/contracts';
import { createContext, useContext, useMemo } from 'react';

/**
 * Words a doctor searched for, drawn on the kept yellow wherever a note's runs hold them (Search's and Saved's pane
 * show a section with her words found; design L3: yellow only, no weight). Only `Rich` reads it, and only where no Rx
 * mark or kept mark already cuts the runs. The reader mounts no provider, so the note itself is never touched.
 */
export const FindWordsContext = createContext<readonly string[]>([]);

/** The words as they are looked for: lower case, two letters or more, each once. */
export const findTerms = (words: string): string[] => [...new Set(words.toLowerCase().split(/\s+/).filter((w) => w.length >= 2))];

/** A letter or digit: a term is found only where a word starts ("in" is not found inside "ferritin"). */
const WORDY = /[\p{L}\p{N}]/u;

/** Where the terms stand in a text, case aside, at the start of a word, longest first where two overlap; sorted, never overlapping. */
export function findRanges(text: string, terms: readonly string[]): [number, number][] {
  if (!terms.length) return [];
  const low = text.toLowerCase();
  const all: [number, number][] = [];
  // Lower case must keep every character's place, or the marks would drift (a few letters change length).
  if (low.length !== text.length) return [];
  for (const t of terms) for (let i = low.indexOf(t); i >= 0; i = low.indexOf(t, i + 1)) if (i === 0 || !WORDY.test(low[i - 1]!)) all.push([i, i + t.length]);
  all.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out: [number, number][] = [];
  for (const r of all) if (!out.length || r[0] >= out[out.length - 1]![1]) out.push(r);
  return out;
}

export interface FoundPiece {
  spans: Span[];
  found: boolean;
}

/** The runs cut where the terms are found; each piece keeps its runs' own bold, italic and links. */
export function cutFound(spans: readonly Span[], ranges: readonly [number, number][]): FoundPiece[] {
  const out: FoundPiece[] = [];
  const push = (s: Span, found: boolean) => {
    const last = out[out.length - 1];
    if (last && last.found === found) last.spans.push(s);
    else out.push({ spans: [s], found });
  };
  let at = 0;
  let r = 0;
  for (const s of spans) {
    const end = at + s.text.length;
    let from = at;
    while (from < end) {
      while (r < ranges.length && ranges[r]![1] <= from) r++;
      const range = ranges[r];
      const inside = !!range && range[0] <= from;
      const to = Math.min(end, inside ? range[1] : (range?.[0] ?? end));
      push({ ...s, text: s.text.slice(from - at, to - at) }, inside);
      from = to;
    }
    at = end;
  }
  return out;
}

/** This text's runs cut on the searched words, or null when there are none to draw (outside a provider: always). */
export function useFindWords(spans: readonly Span[]): FoundPiece[] | null {
  const terms = useContext(FindWordsContext);
  return useMemo(() => {
    if (!terms.length) return null;
    const ranges = findRanges(spans.map((s) => s.text).join(''), terms);
    return ranges.length ? cutFound(spans, ranges) : null;
  }, [spans, terms]);
}
