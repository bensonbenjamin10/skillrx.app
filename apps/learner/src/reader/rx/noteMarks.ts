import type { RxAnchor, Span } from '@skillrx/contracts';
import type { OverlayMark } from '../../actions/surface';
import type { PartAnchor } from './anchor';

/**
 * Rx's marks as the note draws them (boards Rx2ShowPhone, Rx2AnswerTablet). A mark names words of one part (a range),
 * a whole part, a whole table row or a whole block; each text part of the note asks which marks fall on it. Pure.
 */

/** A mark as one part draws it. `range` null: the whole of this part. `badge`: the number is drawn here. */
export interface PartMark {
  n: number;
  /** `markKey` of the mark itself, whichever part draws its number. */
  key: string;
  /** Lit (the step Rx is on, or every mark before the walk starts); otherwise drawn quietly. */
  on: boolean;
  badge: boolean;
  range: [number, number] | null;
  /**
   * The mark is on a whole table row or a whole block, and this part is only one piece of it: its words get no line
   * under them (a table of underlined cells reads as a table of links); lit, they are tinted, and the number says the rest.
   */
  plain: boolean;
}

/** One name for a mark's place and words: where its number is in the note (`RxMarked` says where that is on screen). */
export const markKey = (a: RxAnchor): string => `${a.block}|${a.part ?? ''}|${a.cell ?? ''}|${a.range ? a.range.join('-') : ''}`;

/** Block types whose own text is one part: a whole-block mark is drawn on that text, number and all. */
const OWN_TEXT = new Set(['heading', 'text', 'pearl', 'trap', 'india', 'mnemonic', 'case']);

/** The marks on a whole block that has no text of its own to carry the number (a table, a list, a picture): the block wears it. */
export function blockMarks(block: { id: string; type: string }, marks: readonly OverlayMark[], lit: number | null): PartMark[] {
  if (OWN_TEXT.has(block.type)) return [];
  return marks.flatMap((m) => (m.n !== null && m.anchor.block === block.id && !m.anchor.part && !m.anchor.range ? [{ n: m.n, key: markKey(m.anchor), on: lit === null || lit === m.n, badge: true, range: null, plain: true }] : []));
}

/** The block carries the number of a mark on the whole of it in its own caption line, not in a row above it. */
export const captionCarries = (block: { type: string; caption?: unknown }): boolean => block.type === 'table' && !!block.caption;

/** The rows of a table that a lit mark of Rx's holds whole: each row marked by itself, or every row (`all`) when the table is. */
export function litRows(blockId: string, marks: readonly OverlayMark[], lit: number | null): { all: boolean; rows: ReadonlySet<string> } {
  const on = marks.filter((m) => m.n !== null && m.anchor.block === blockId && !m.anchor.range && m.anchor.cell === undefined && (lit === null || lit === m.n));
  return { all: on.some((m) => !m.anchor.part), rows: new Set(on.flatMap((m) => (m.anchor.part ? [m.anchor.part] : []))) };
}

/**
 * The marks that fall on the part at `anchor`, in the order of their numbers: its own words; all of it when the mark
 * is its whole table row (the row's first cell carries the number) or its whole block.
 */
export function marksOn(anchor: PartAnchor, marks: readonly OverlayMark[], lit: number | null): PartMark[] {
  const out: PartMark[] = [];
  for (const m of marks) {
    const a = m.anchor;
    if (m.n === null || a.block !== anchor.block) continue;
    const head = { n: m.n, key: markKey(a), on: lit === null || lit === m.n };
    const samePart = (a.part ?? '') === (anchor.part ?? '');
    if (samePart && a.cell === anchor.cell) out.push({ ...head, badge: true, range: a.range ?? null, plain: false });
    else if (samePart && a.cell === undefined && !a.range) out.push({ ...head, badge: anchor.cell === 0, range: null, plain: true });
    else if (!a.part && !a.range && anchor.part) out.push({ ...head, badge: false, range: null, plain: true });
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
    pieces.push({ spans: cut, text: cut.map((s) => s.text).join(''), marks: held.map((r) => r.mark), starts: held.filter((r) => r.from === from && r.mark.badge).map((r) => r.mark) });
  }
  return pieces;
}
