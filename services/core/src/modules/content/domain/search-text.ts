import type { MatchRange } from '@skillrx/contracts';

/**
 * The words of a doctor's search, and how they are matched and shown (R1-23). Pure: the repository turns terms into
 * tsqueries, the service cuts excerpts. Medico's lessons (read, not copied): exact words first, the last word as a
 * prefix while typing, and an excerpt around the first match.
 */

/** At most this many words of a query count; the rest is noise for keywords (the meaning leg still reads all of it). */
const MAX_TERMS = 12;
const MAX_TERM_CHARS = 40;

/** The query's words, lowercased, letters and digits only (so nothing reaches a tsquery as an operator). */
export function terms(q: string): string[] {
  const words = q.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return [...new Set(words.map((w) => w.slice(0, MAX_TERM_CHARS)))].slice(0, MAX_TERMS);
}

/** Every word exact ("mi" is MI, never "mitral"); for `simple`. Null: no words. */
export const allWordsQuery = (ts: readonly string[]): string | null => (ts.length ? ts.join(' & ') : null);

/** Every word, the last as a prefix ("duke crit" finds "Duke criteria"): a weak hit in the deep pass, below exact words. */
export const prefixQuery = (ts: readonly string[]): string | null => (ts.length ? ts.map((t, i) => (i === ts.length - 1 ? `${t}:*` : t)).join(' & ') : null);

/** Any word (stems, `english`): finds blocks with only some of the words, which count alone only while the meaning leg does not run. */
export const anyWordQuery = (ts: readonly string[]): string | null => (ts.length ? ts.join(' | ') : null);

/** Where the terms start words in `text`, as [from, to) ranges, sorted and not overlapping. */
export function matchRanges(text: string, ts: readonly string[]): MatchRange[] {
  if (!ts.length) return [];
  const lower = text.toLowerCase();
  const found: MatchRange[] = [];
  for (const t of ts) {
    for (let at = lower.indexOf(t); at !== -1; at = lower.indexOf(t, at + 1)) {
      if (at > 0 && /[\p{L}\p{N}]/u.test(lower[at - 1]!)) continue;
      // A whole word, or the start of one (the typed prefix): bold only what was typed.
      found.push([at, at + t.length]);
    }
  }
  found.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out: MatchRange[] = [];
  for (const r of found) {
    const last = out[out.length - 1];
    if (last && r[0] < last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
}

/**
 * At most `max` characters of `text` around its first match (from its start when nothing matches, as a meaning
 * hit may), cut at word boundaries, with an ellipsis where it was cut; and the match ranges within it.
 */
export function excerpt(text: string, ts: readonly string[], max: number): { excerpt: string; matches: MatchRange[] } {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return { excerpt: flat, matches: matchRanges(flat, ts) };
  const first = matchRanges(flat, ts)[0]?.[0] ?? 0;
  let from = Math.max(0, first - Math.floor(max / 4));
  if (from > 0) {
    const space = flat.indexOf(' ', from);
    from = space !== -1 && space < first ? space + 1 : from;
  }
  let to = Math.min(flat.length, from + max);
  if (to < flat.length) {
    const space = flat.lastIndexOf(' ', to);
    if (space > from + max / 2) to = space;
  }
  const head = from > 0 ? '…' : '';
  const body = `${head}${flat.slice(from, to)}${to < flat.length ? '…' : ''}`;
  return { excerpt: body, matches: matchRanges(body, ts) };
}

/**
 * The quick pass's order for a title: 0 the whole title, 1 it starts with the query, 2 every word starts a word in
 * it, 3 it contains the query; null when none (not shown).
 */
export function quickRank(title: string, q: string, ts: readonly string[]): number | null {
  const t = title.toLowerCase().replace(/\s+/g, ' ').trim();
  const query = q.toLowerCase().replace(/\s+/g, ' ').trim();
  if (!query) return null;
  if (t === query) return 0;
  if (t.startsWith(query)) return 1;
  const starts = (w: string) => matchRanges(t, [w]).length > 0;
  if (ts.length && ts.every(starts)) return 2;
  if (t.includes(query)) return 3;
  return null;
}
