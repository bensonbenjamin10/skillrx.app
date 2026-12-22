/**
 * Rx's numbers on marked words stand beside the note, never inside a line (board ReaderLayout, rule 2): in the gutter,
 * level with the first marked line, at every size and beside every kind of block. This file is the arithmetic: where
 * each number goes, and how far the reader's own tick or dot steps down when a number takes its place.
 */

/** A number beside the words is 16 across. */
export const LANE_NUMBER = 16;
/** A number on a ring is 18 across with 2 px of the page's colour all round it. */
const RING_NUMBER = 22;

/**
 * How far left of the words a mark `size` wide starts: `room` where the gutter has it (a tablet, the web), else in the
 * middle of the gutter (a phone's 20). Pure.
 */
export const besideWords = (gutter: number, size: number, room: number): number => (gutter > room ? -room : -(gutter + size) / 2);
/** Two numbers on one line: the second goes under the first, this far clear of it. */
const BETWEEN = 2;
/** The reader's own mark stands between these, from the block's top (`MarginMark`: a tick at 4, a dot at 10). */
const MARK_HEAD = 4;
const MARK_FOOT = 22;
/** Under a number the reader's mark starts this far below it: a dot then sits on the next line of the note. */
const UNDER = 5;

export interface LaneNumber {
  n: number;
  /** Its top edge, from the block's top. */
  top: number;
  /** The words the mark begins with: the number is read out with them, not as a stray digit. */
  words: string;
}

/**
 * Where each number is drawn. `mid`: the middle of the mark's first line, from the block's top. They come out from the
 * top down; a number that would sit on the one above it goes under it. `from`: nothing is drawn above this (the
 * numbers of Rx's ring round the same box stand there).
 */
export function laneNumbers(at: ReadonlyArray<{ n: number; words: string; mid: number }>, size: number, from = -Infinity): LaneNumber[] {
  let free = from;
  return [...at]
    .sort((a, b) => a.mid - b.mid || a.n - b.n)
    .map((m) => {
      const top = Math.max(Math.round(m.mid - size / 2), free);
      free = top + size + BETWEEN;
      return { n: m.n, top, words: m.words };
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
export const sameNumbers = (a: readonly LaneNumber[], b: readonly LaneNumber[]): boolean => a.length === b.length && a.every((m, i) => m.n === b[i]!.n && m.top === b[i]!.top && m.words === b[i]!.words);

/**
 * A box's ring carries its own numbers on the box's left edge, close to where a word mark's number goes: the foot of the ring's numbers, from the block's top, so the word marks start under them. `ring`: the ring's shape
 * (`ringOfBlock`); `count`: how many numbers it carries. A ring whose number is in its corner is clear of the words.
 */
export function ringFoot(ring: { box: { top: number }; numberY: number } | null, count: number, corner: number): number {
  if (!ring || count === 0 || ring.numberY <= corner) return -Infinity;
  return ring.box.top + ring.numberY + RING_NUMBER / 2 + (count - 1) * RING_NUMBER + BETWEEN;
}

/**
 * The line of a laid-out text that holds its character `at` (the apps: `onTextLayout` gives each line's words and its
 * place in the text's own view). Null before the text is laid out, or when the text is shorter than `at`.
 */
export function lineOf<L extends { text: string }>(lines: readonly L[], at: number): L | null {
  let seen = 0;
  for (const l of lines) {
    seen += l.text.length;
    if (at < seen) return l;
  }
  return null;
}
