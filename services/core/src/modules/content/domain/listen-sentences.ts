/**
 * Listen mode's sentence split (R1-25, plan §1.3 and v2 M1/L2). Pure. A sentence is a range [from, to) of the text it
 * was cut from (UTF-16 units, as an `RxAnchor` counts), trimmed of spaces, so the reading line can tint exactly those
 * words and Ask can send them as the anchor.
 *
 * A full stop ends a sentence only when a space (or the end) follows it and what follows is not lower case, and the word
 * before it is not a known abbreviation ("e.g.", "Dr.", "vs."), a single letter ("S. aureus", an initial; but not after
 * a word that names the letter: "vitamin K. Then") or a list number at the start of a line ("1. Fever"). A decimal ("38.3") never splits, since no space follows its point.
 * "!", "?" and "…" end a sentence the same way; a line break always does.
 */

/** Words whose full stop is never a sentence's end (compared in lower case, without the dot). "etc.", "min." and "No." are
 * left out: each often ends a sentence ("Repeat every 15 min. Check…"). */
export const ABBREVIATIONS: ReadonlySet<string> = new Set([
  'e.g', 'eg', 'i.e', 'ie', 'vs', 'viz', 'cf', 'approx', 'ca', 'al', 'dr', 'drs', 'mr', 'mrs', 'ms', 'prof', 'st', 'sr', 'jr', 'fig', 'figs',
  'vol', 'ed', 'eds', 'resp', 'incl', 'esp', 'sp', 'spp', 'var', 'ref', 'refs', 'dept', 'univ', 'inc', 'ltd', 'co',
]);

/**
 * Words after which a single capital letter is a name, not an initial, so its full stop can end a sentence ("Give
 * vitamin K. Then check INR.", "Hepatitis B. It spreads by blood."). Compared in lower case. PR 186 review L1.
 */
export const LETTER_NAMERS: ReadonlySet<string> = new Set([
  'vitamin', 'hepatitis', 'group', 'type', 'factor', 'class', 'grade', 'stage', 'phase', 'lead', 'zone', 'schedule', 'list', 'protein', 'complex', 'variant', 'antigen', 'strain',
]);

/** How long a piece of text is, for the split: [from, to) of `text`. */
export type Size = (text: string, from: number, to: number) => number;
const byChars: Size = (_t, from, to) => to - from;

/** A long item is split at clause boundaries above this many characters (Google refuses overly long sentences, v2 L2). */
export const LISTEN_SENTENCE_MAX = 300;

const CLOSERS = new Set([')', ']', '"', "'", '”', '’', '»']);
const ENDERS = new Set(['.', '!', '?', '…']);
const isSpace = (c: string | undefined) => c !== undefined && /\s/.test(c);
const isLower = (c: string | undefined) => c !== undefined && /\p{Ll}/u.test(c);

/** The word that ends at `end` (exclusive): back to the previous space. */
function wordBefore(text: string, end: number): { word: string; start: number } {
  let i = end;
  while (i > 0 && !isSpace(text[i - 1])) i--;
  return { word: text.slice(i, end), start: i };
}

/** The word before the one starting at `start`, in lower case and without punctuation ("Vitamin" → "vitamin"). */
function previousWord(text: string, start: number): string {
  let i = start;
  while (i > 0 && isSpace(text[i - 1])) i--;
  return i === start ? '' : wordBefore(text, i).word.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
}

/** True when the full stop at `dot` belongs to its word, not to the sentence. */
function dotIsPartOfWord(text: string, dot: number): boolean {
  const { word, start } = wordBefore(text, dot);
  const bare = word.replace(/^[("'“‘[]+/, '');
  if (ABBREVIATIONS.has(bare.toLowerCase())) return true;
  // An initial or a genus ("S. aureus", "J. Smith"), unless a word before it names the letter ("vitamin K.").
  if (/^\p{L}$/u.test(bare)) return !LETTER_NAMERS.has(previousWord(text, start));
  // "1." or "2)" opening a line or the text: a list number, not an end.
  const lineStart = start === 0 || text[start - 1] === '\n';
  if (lineStart && /^\d{1,2}$/.test(bare)) return true;
  // "a.m.", "U.S.": a dot inside the word means an abbreviation that ends here.
  return /\p{L}\.\p{L}$/u.test(bare);
}

/** The ranges of the sentences of `text`, in order, trimmed. Empty text gives none. */
export function sentenceRanges(text: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let start = 0;
  const push = (from: number, to: number) => {
    while (from < to && isSpace(text[from])) from++;
    while (to > from && isSpace(text[to - 1])) to--;
    if (to > from) out.push([from, to]);
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === '\n') {
      push(start, i);
      start = i + 1;
      continue;
    }
    if (!ENDERS.has(c)) continue;
    // Take a run of enders and closers ("...", '?"', ".)") as one end.
    let end = i + 1;
    while (end < text.length && (ENDERS.has(text[end]!) || CLOSERS.has(text[end]!))) end++;
    if (end < text.length && !isSpace(text[end])) continue; // "38.3", "mg/dL.x", "e.g.," : no space after
    let next = end;
    while (next < text.length && isSpace(text[next])) next++;
    if (next < text.length && isLower(text[next])) continue; // "e.g. fever", "S. aureus"
    if (c === '.' && end === i + 1 && dotIsPartOfWord(text, i)) continue;
    push(start, end);
    start = end;
    i = end - 1;
  }
  push(start, text.length);
  return out;
}

/**
 * Splits a range of `text` that is longer than `max` at clause boundaries: after "; " first, then after ", ", greedily
 * so each piece is as long as it can be within `max`. A clause longer than `max` stays whole (the voice may refuse it;
 * the recorder then fails that item alone). `size` measures a piece: its characters by default, or its spoken length
 * (the lexicon can make "mg/dL" four times longer).
 */
export function splitLong(text: string, range: [number, number], max = LISTEN_SENTENCE_MAX, size: Size = byChars): Array<[number, number]> {
  if (size(text, range[0], range[1]) <= max) return [range];
  for (const sep of [';', ',']) {
    const cuts: number[] = [];
    for (let i = range[0]; i < range[1] - 1; i++) if (text[i] === sep && isSpace(text[i + 1])) cuts.push(i + 1);
    if (!cuts.length) continue;
    const out: Array<[number, number]> = [];
    let from = range[0];
    let last = from;
    for (const cut of [...cuts, range[1]]) {
      if (size(text, from, cut) > max && last > from) {
        out.push(trim(text, [from, last]));
        from = last;
      }
      last = cut;
    }
    out.push(trim(text, [from, range[1]]));
    const pieces = out.filter((r) => r[1] > r[0]);
    // A piece still too long is split at the next, finer separator.
    return sep === ';' ? pieces.flatMap((r) => splitLong(text, r, max, size)) : pieces;
  }
  return [range];
}

function trim(text: string, [from, to]: [number, number]): [number, number] {
  while (from < to && isSpace(text[from])) from++;
  while (to > from && isSpace(text[to - 1])) to--;
  return [from, to];
}

/** The sentences of `text` as ranges, each long one split at its clauses. */
export const listenRanges = (text: string, max = LISTEN_SENTENCE_MAX, size: Size = byChars): Array<[number, number]> =>
  sentenceRanges(text).flatMap((r) => splitLong(text, r, max, size));
