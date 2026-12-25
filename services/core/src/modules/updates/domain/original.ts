/**
 * The parts of an update's original document that bear on a question (ADR-0039). An original runs to hundreds of
 * pages, so Rx is given the few parts that share the question's words. Pure: no model, no fetch.
 */
export interface OriginalPart {
  key: string;
  text: string;
}
/** An original's part, with the words it is found by. */
export interface IndexedPart {
  text: string;
  terms: ReadonlySet<string>;
}
const PART_CHARS = 1_100;
const PARTS_MAX = 8;
/** Words are compared by their first letters, so "children" finds "child" and "bleed" finds "bleeding". */
const STEM = 4;
const COMMON = new Set('about after also been before being both could does each from give given have into more most much only other over same should some such than that their them then there these they this those used using were what when where which while will with would your update patient patients'.split(' '));

const termsOf = (s: string): string[] => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => (w.length > 2 || /\d/.test(w)) && !COMMON.has(w)).map((w) => (w.length > STEM ? w.slice(0, STEM) : w));

/** An original cut at the ends of sentences, into parts of about `PART_CHARS`. */
function partsOf(text: string): string[] {
  const out: string[] = [];
  let part = '';
  for (const s of text.replace(/<\/?passage[^>]*>/gi, ' ').replace(/\s+/g, ' ').split(/(?<=[.!?;:])\s/)) {
    // A table read from a PDF may hold no full stop for pages.
    for (let at = 0; at < s.length; at += PART_CHARS) {
      const piece = s.slice(at, at + PART_CHARS);
      if (part && part.length + piece.length > PART_CHARS) {
        out.push(part);
        part = '';
      }
      part = part ? `${part} ${piece}` : piece;
    }
  }
  if (part) out.push(part);
  return out;
}

/** The originals ready to be looked through. Done once: a long guideline takes tens of milliseconds. */
export const indexed = (originals: readonly string[]): IndexedPart[] => originals.flatMap(partsOf).map((text) => ({ text, terms: new Set(termsOf(text)) }));

/** The parts nearest the question, in the order they are written; none when no part shares a word with it. A rare word counts for more. */
export function originalParts(parts: readonly IndexedPart[], question: string): OriginalPart[] {
  const asked = [...new Set(termsOf(question))];
  const weight = new Map(asked.map((t) => [t, Math.log(1 + parts.length / (1 + parts.filter((p) => p.terms.has(t)).length))]));
  return parts
    .map((p, at) => ({ text: p.text, at, score: asked.reduce((n, t) => n + (p.terms.has(t) ? weight.get(t)! : 0), 0) }))
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .slice(0, PARTS_MAX)
    .sort((a, b) => a.at - b.at)
    .map((p, i) => ({ key: `o${i + 1}`, text: p.text }));
}
