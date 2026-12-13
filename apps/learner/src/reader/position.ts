/**
 * Where in the note the doctor is, from block heights alone. Heights, not positions: on the web a view reports its
 * layout only when its size changes (a ResizeObserver), so a block pushed down by a font or a warm-up above it keeps
 * a stale `y`, while every height stays current.
 */

/** A block is "where the doctor is" once its top passes this far below the top of the scroll view. */
export const READ_LINE = 96;

/** The top of a block inside the column of blocks, or undefined while a block before it has not been measured. */
export function blockTop(ids: readonly string[], heights: ReadonlyMap<string, number>, id: string): number | undefined {
  let y = 0;
  for (const b of ids) {
    if (b === id) return y;
    const h = heights.get(b);
    if (h === undefined) return undefined;
    y += h;
  }
  return undefined;
}

/** The block on the reading line at scroll offset `scrollY`; `base` is where the column starts in the scroll content. */
export function blockAtLine(ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, scrollY: number): string | undefined {
  const line = scrollY + READ_LINE - base;
  let y = 0;
  let at = ids[0];
  for (const id of ids) {
    if (y > line) break;
    at = id;
    const h = heights.get(id);
    if (h === undefined) break;
    y += h;
  }
  return at;
}

/** The offset that puts a block's top just above the reading line, so the block read there is the block restored. */
export const restoreOffset = (base: number, top: number): number => Math.max(0, base + top - READ_LINE + 1);

/**
 * Whether a scroll event is the doctor's rather than the reader's own restore: its offset is not where the reader last
 * put it (allowing for the browser clamping that to the end of a short note).
 */
export function isDoctorsScroll(y: number, expected: number, contentHeight: number, viewHeight: number): boolean {
  const reachable = Math.min(expected, Math.max(0, contentHeight - viewHeight));
  return Math.abs(y - reachable) > 2;
}

/**
 * Where to scroll so a block's foot is in view after it grew under the fold (a lesson step's result and its Next step):
 * null when the foot is already in view; never backwards, so a card taller than the screen does not jump to its top.
 */
export function revealOffset(y: number, view: number, start: number, height: number, margin = 16): number | null {
  const foot = start + height + margin;
  if (view <= 0 || foot <= y + view) return null;
  return Math.max(y, foot - view);
}

/**
 * How far below the top of the view one of Rx's marks is put when Rx shows it: a quarter of the way down (the top 40%
 * of the note above Rx's strip, board Rx2ShowPhone), never under the top bar's shadow or far down a tall window.
 * `view` 0: the view's height is not known yet (nothing has scrolled), and the reading line serves.
 */
export const markLine = (view: number): number => (view > 0 ? Math.max(72, Math.min(200, Math.round(view * 0.25))) : READ_LINE);

/** Of two blocks (either may be missing), the one further into the note; null when neither is in it. */
export function laterOf(ids: readonly string[], a: string | null, b: string | null): string | null {
  const ia = a ? ids.indexOf(a) : -1;
  const ib = b ? ids.indexOf(b) : -1;
  const i = Math.max(ia, ib);
  return i < 0 ? null : ids[i]!;
}

/**
 * Whether a sitting that opens the note with the doctor this far into it (`furthest`: the furthest block they had
 * reached before; null on a first read) begins at the note's start, that is within its first tenth. Only such a
 * sitting's time is the note's reading time. The last sitting of a note read in pieces is not: sent as if it were, it
 * tells the planner the doctor reads far faster than they do (review 4 H1 on PR 67).
 */
export function beginsAtStart(ids: readonly string[], furthest: string | null): boolean {
  const reached = furthest ? ids.indexOf(furthest) : -1;
  return reached <= Math.floor(ids.length / 10);
}
