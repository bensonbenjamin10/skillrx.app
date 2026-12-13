import type { MatchedBy } from '@skillrx/contracts';

/**
 * The keyword-first merge of a search's two legs (ADR-0014 §4; Medico's lesson, written fresh). Strong keyword hits
 * (every word, exact or as stems) come first by keyword rank; then meaning hits within the relevance floor by
 * distance; then weak keyword hits by rank. One hit per block: a block found by both legs keeps its best tier and is
 * marked `both`. A block that holds only SOME of the words counts on its own only while the meaning leg did not run:
 * when it ran, such a block must also be within the floor (the staging eval, 13 Dec 2026: "criteria" alone brought
 * another note's blocks for "Duke criteria"). Pure.
 */
export interface KeywordHit {
  key: string;
  /** Every word matched. */
  strong: boolean;
  /** Every word is there, the last at least as the start of a word; false: only some of the words. */
  whole: boolean;
  rank: number;
}
export interface MeaningHit {
  key: string;
  distance: number;
}
export interface Merged {
  key: string;
  matchedBy: MatchedBy;
}

/**
 * `meaningRan`: the meaning leg answered (its hits are those within the floor), so some-words hits need it. A function
 * says it hit by hit, for a merge of several kinds at once (Saved: note blocks need it, question stems never do).
 */
export function mergeHits(keyword: readonly KeywordHit[], meaning: readonly MeaningHit[], meaningRan: boolean | ((key: string) => boolean) = false): Merged[] {
  const ran = typeof meaningRan === 'function' ? meaningRan : () => meaningRan;
  const kw = new Map<string, KeywordHit>();
  for (const h of keyword) {
    const had = kw.get(h.key);
    const better = h.strong !== had?.strong ? h.strong : h.whole !== had?.whole ? h.whole : h.rank > (had?.rank ?? -Infinity);
    if (!had || better) kw.set(h.key, h);
  }
  const mn = new Map<string, number>();
  for (const h of meaning) mn.set(h.key, Math.min(mn.get(h.key) ?? Infinity, h.distance));

  const byRank = (a: KeywordHit, b: KeywordHit) => b.rank - a.rank || (mn.get(a.key) ?? Infinity) - (mn.get(b.key) ?? Infinity) || a.key.localeCompare(b.key);
  const strong = [...kw.values()].filter((h) => h.strong).sort(byRank);
  const seen = new Set(strong.map((h) => h.key));
  const meaningOnly = [...mn.entries()].filter(([k]) => !seen.has(k)).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  for (const [k] of meaningOnly) seen.add(k);
  const whole = new Set(keyword.filter((h) => h.whole).map((h) => h.key));
  const weak = [...kw.values()].filter((h) => !seen.has(h.key) && (!ran(h.key) || whole.has(h.key))).sort(byRank);

  const tag = (k: string): MatchedBy => (kw.has(k) && mn.has(k) ? 'both' : kw.has(k) ? 'keyword' : 'meaning');
  return [...strong.map((h) => h.key), ...meaningOnly.map(([k]) => k), ...weak.map((h) => h.key)].map((key) => ({ key, matchedBy: tag(key) }));
}

/** A preview of `n` hits with at most `perTopic` from one topic (`all`'s sections: breadth over one note's repeats). */
export function preview<T extends { topic: string }>(hits: readonly T[], n: number, perTopic: number): T[] {
  const count = new Map<string, number>();
  const out: T[] = [];
  for (const h of hits) {
    if (out.length === n) break;
    const c = count.get(h.topic) ?? 0;
    if (c >= perTopic) continue;
    count.set(h.topic, c + 1);
    out.push(h);
  }
  return out;
}
