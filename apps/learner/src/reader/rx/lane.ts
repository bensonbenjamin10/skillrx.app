/**
 * Rx's numbers on marked words stand beside the note, never inside a line (board ReaderLayout, rule 2; the design
 * thread's ruling of 14 Dec 2026 makes it one rule at every size). Beside plain text, and beside a box on a tablet or
 * the web, the number is in the mark lane on the first marked line. On a phone a box fills the lane, so there the
 * number is centred on the box's left edge. This file is the arithmetic: where each number goes, and how far the
 * reader's own tick or dot steps down when a number takes its place.
 */

/** A number in the lane is 16 across. */
export const LANE_NUMBER = 16;
/** A number on a box's edge is 18 across with 2 px of the page's colour all round it, as on a ring. */
export const EDGE_NUMBER = 22;
/** Two numbers on one line: the second goes under the first, this far clear of it. */
const BETWEEN = 2;
/** The reader's own mark stands between these, from the block's top (`MarginMark`: a tick at 4, a dot at 10). */
const MARK_HEAD = 4;
const MARK_FOOT = 22;
/** Under a number the reader's mark starts this far below it: a dot then sits on the next line of the note. */
const UNDER = 5;

export interface LaneNumber {
  n: number;
  /** The step Rx is on (solid); otherwise an outline. */
  on: boolean;
  /** Its top edge, from the block's top. */
  top: number;
}

/**
 * Where each number is drawn. `mid`: the middle of the mark's first line, from the block's top. They come out from the
 * top down; a number that would sit on the one above it goes under it.
 */
export function laneNumbers(at: ReadonlyArray<{ n: number; on: boolean; mid: number }>, size: number): LaneNumber[] {
  let free = -Infinity;
  return [...at]
    .sort((a, b) => a.mid - b.mid || a.n - b.n)
    .map((m) => {
      const top = Math.max(Math.round(m.mid - size / 2), free);
      free = top + size + BETWEEN;
      return { n: m.n, on: m.on, top };
    });
}

/**
 * How far the reader's own tick or dot moves down the lane so that it stands under Rx's number and not on it; 0 where
 * no number is in its way. `numbers` from the top down (`laneNumbers`).
 */
export function markDrop(numbers: readonly LaneNumber[], size: number): number {
  let drop = 0;
  for (const m of numbers) if (m.top < drop + MARK_FOOT && m.top + size > drop + MARK_HEAD) drop = m.top + size + UNDER;
  return drop;
}

/** The same numbers in the same places: nothing to draw again. */
export const sameNumbers = (a: readonly LaneNumber[], b: readonly LaneNumber[]): boolean => a.length === b.length && a.every((m, i) => m.n === b[i]!.n && m.on === b[i]!.on && m.top === b[i]!.top);
