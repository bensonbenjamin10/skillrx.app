import type { RxAnchor, Span } from '@skillrx/contracts';
import type { OverlayMark } from '../../actions/surface';
import type { PartAnchor } from './anchor';

/**
 * Rx's marks as the note draws them (boards Rx2ShowPhone, Rx2AnswerTablet, RxBlockStates). Words keep the line; whole
 * things get a ring. A mark on words (a phrase, a sentence, a paragraph, the text of one table cell or list item) is
 * drawn by the text part it falls on; a mark on a whole thing (a table row, a whole table, a list, a picture, a box)
 * changes nothing inside it: a ring is drawn round it, with the number on the ring. Pure.
 */

/** A mark on words, as one part draws it. `range` null: the whole of this part. */
export interface PartMark {
  n: number;
  /** `markKey` of the mark. */
  key: string;
  /** Lit (the step Rx is on, or every mark before the walk starts); otherwise drawn quietly. */
  on: boolean;
  range: [number, number] | null;
}

/** A mark on a whole thing, as its ring draws it. `on`: the step Rx is on (the ring); otherwise only its outlined number. */
export interface RingMark {
  n: number;
  key: string;
  on: boolean;
}

/** One name for a mark's place and words: where it is in the note (the mark says where that is on screen). */
export const markKey = (a: RxAnchor): string => `${a.block}|${a.part ?? ''}|${a.cell ?? ''}|${a.range ? a.range.join('-') : ''}`;

/** Blocks that are words when Rx marks the whole of them: a paragraph, a heading. Any other block marked whole is a whole thing. */
const WORDS = new Set(['heading', 'text']);

/**
 * Whether a mark is on a whole thing: a whole block that is not a paragraph or a heading, or a whole row of a table.
 * Words of a part, one table cell, a list item or another named part are words. `type`: the type of the mark's block
 * (undefined: not a block this doctor is shown, so nothing draws it either way).
 */
export function isWhole(a: RxAnchor, type: string | undefined): boolean {
  if (a.range || a.cell !== undefined || type === undefined) return false;
  return a.part ? type === 'table' : !WORDS.has(type);
}

/** Rx's marks apart: those on words, which the note's text draws, and those on whole things, which get the ring. */
export function splitMarks(marks: readonly OverlayMark[], typeOf: (block: string) => string | undefined): { words: OverlayMark[]; whole: OverlayMark[] } {
  const words: OverlayMark[] = [];
  const whole: OverlayMark[] = [];
  for (const m of marks) (isWhole(m.anchor, typeOf(m.anchor.block)) ? whole : words).push(m);
  return { words, whole };
}

/**
 * The marks on the whole thing at `place` (a block, or a row of a table), in the order of their numbers. One ring at a
 * time: only the step Rx is on is `on`; before the walk starts (`lit` null) every one waits.
 */
export function ringsOn(place: { block: string; part?: string }, whole: readonly OverlayMark[], lit: number | null): RingMark[] {
  return whole
    .flatMap((m) => (m.n !== null && m.anchor.block === place.block && (m.anchor.part ?? '') === (place.part ?? '') ? [{ n: m.n, key: markKey(m.anchor), on: lit === m.n }] : []))
    .sort((x, y) => x.n - y.n);
}

/**
 * A table's rings: round the whole table, and round each of its rows (`ids`, in order). A mark on a row this table
 * does not have (the note changed under an older answer) is shown round the whole table, never dropped unseen.
 */
export function tableRings(table: readonly RingMark[], rows: ReadonlyMap<string, readonly RingMark[]>, ids: readonly string[]): { table: readonly RingMark[]; rows: ReadonlyMap<string, readonly RingMark[]> } {
  const lost = [...rows].filter(([id]) => !ids.includes(id));
  if (lost.length === 0) return { table, rows };
  return {
    table: [...table, ...lost.flatMap(([, marks]) => marks)].sort((x, y) => x.n - y.n),
    rows: new Map([...rows].filter(([id]) => ids.includes(id))),
  };
}

/** The marks on words that fall on the part at `anchor` (the same block, part and cell), in the order of their numbers. */
export function marksOn(anchor: PartAnchor, marks: readonly OverlayMark[], lit: number | null): PartMark[] {
  const out: PartMark[] = [];
  for (const m of marks) {
    const a = m.anchor;
    if (m.n === null || a.block !== anchor.block || (a.part ?? '') !== (anchor.part ?? '') || a.cell !== anchor.cell) continue;
    out.push({ n: m.n, key: markKey(a), on: lit === null || lit === m.n, range: a.range ?? null });
  }
  return out.sort((x, y) => x.n - y.n);
}

/** A stretch of a part's runs, and the marks of Rx's that hold it (none: plain text). */
export interface Piece {
  spans: Span[];
  text: string;
  /** Every mark these words are in, in the order of their numbers. Marks may overlap: a quote inside a marked cell. */
  marks: PartMark[];
  /** The marks whose number is drawn before these words: the ones that begin here. */
  starts: PartMark[];
}

/**
 * A part's runs cut wherever one of its marks begins or ends (ranges count UTF-16 units of the runs' text joined, as
 * the server counts them). Every character of the part is in exactly one piece, in order, and every mark that holds
 * words of this text is in at least one piece and has its number drawn once, where it begins: the walk has a step for
 * each mark, so each must be there to light. A mark that holds no words of this text is left out.
 */
export function cutSpans(spans: readonly Span[], marks: readonly PartMark[]): Piece[] {
  const total = spans.reduce((n, s) => n + s.text.length, 0);
  const clamp = (i: number) => Math.max(0, Math.min(total, i));
  const ranges = marks
    .map((mark) => ({ mark, from: mark.range ? clamp(mark.range[0]) : 0, to: mark.range ? clamp(mark.range[1]) : total }))
    .filter((r) => r.to > r.from)
    .sort((a, b) => a.mark.n - b.mark.n);
  const cuts = [...new Set([0, total, ...ranges.flatMap((r) => [r.from, r.to])])].sort((a, b) => a - b);
  const pieces: Piece[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const from = cuts[i]!;
    const to = cuts[i + 1]!;
    const cut: Span[] = [];
    let at = 0;
    for (const s of spans) {
      const start = Math.max(from, at);
      const end = Math.min(to, at + s.text.length);
      if (end > start) cut.push({ ...s, text: s.text.slice(start - at, end - at) });
      at += s.text.length;
    }
    const held = ranges.filter((r) => r.from <= from && r.to >= to);
    pieces.push({ spans: cut, text: cut.map((s) => s.text).join(''), marks: held.map((r) => r.mark), starts: held.filter((r) => r.from === from).map((r) => r.mark) });
  }
  return pieces;
}
