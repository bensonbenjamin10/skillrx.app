import type { RxAnchor } from '@skillrx/contracts';

/** A place in the note Ask Rx can be asked about: a block's own text, or one row, item, node or table cell of it. */
export interface PartAnchor {
  block: string;
  part?: string;
  /** A table cell's column, from 0. */
  cell?: number;
}

/** What the doctor selected: the anchor the server is sent, and the words, shown back to them (never sent). */
export interface Picked {
  anchor: RxAnchor;
  quote: string;
}

/** One name for a place, whatever words were selected in it. */
export const anchorKey = (a: PartAnchor | RxAnchor): string => `${a.block}|${a.part ?? ''}|${a.cell ?? ''}`;
/** One name for a selection: its place and its words' range. */
export const pickedKey = (a: RxAnchor): string => `${anchorKey(a)}|${a.range ? a.range.join('-') : ''}`;

/** `[start, end)` of `text` without the spaces at its ends; null when it holds nothing else. */
export function tightRange(text: string, start: number, end: number): [number, number] | null {
  let s = Math.max(0, Math.min(start, text.length));
  let e = Math.max(s, Math.min(end, text.length));
  while (s < e && /\s/.test(text[s]!)) s++;
  while (e > s && /\s/.test(text[e - 1]!)) e--;
  return e > s ? [s, e] : null;
}

/**
 * The selection of `text[start, end)` in a part, as the server takes it (`RxAnchor`): the range counts UTF-16 units of
 * the part's stored text, and is left out when the whole part was selected. Null when only spaces were selected.
 */
export function pickedFrom(a: PartAnchor, text: string, start = 0, end = text.length): Picked | null {
  const r = tightRange(text, start, end);
  const whole = tightRange(text, 0, text.length);
  if (!r || !whole) return null;
  const all = r[0] <= whole[0] && r[1] >= whole[1];
  return {
    anchor: { block: a.block, ...(a.part ? { part: a.part } : {}), ...(a.cell === undefined ? {} : { cell: a.cell }), ...(all ? {} : { range: r }) },
    quote: text.slice(r[0], r[1]),
  };
}
