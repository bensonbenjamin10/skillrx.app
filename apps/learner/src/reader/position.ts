/**
 * Where in the note the doctor is, from block heights alone. Heights, not positions: on the web a view reports its
 * layout only when its size changes (a ResizeObserver), so a block pushed down by a font or a warm-up above it keeps
 * a stale `y`, while every height stays current.
 */

/**
 * A block is "where the doctor is" once its top passes this far below the bar. The note opened at her place puts the
 * block just above this line, with "You stopped here" over it (board ReaderPhoneBar): the space is that line's.
 */
export const READ_LINE = 48;

/**
 * The top of a block inside the column of blocks, or undefined while a block before it has not been measured. A block
 * with no height of its own stands in the margin beside the one before it, and starts where that one does.
 */
export function blockTop(ids: readonly string[], heights: ReadonlyMap<string, number>, id: string): number | undefined {
  let y = 0;
  let before = 0;
  for (const b of ids) {
    const h = heights.get(b);
    if (b === id) return h === 0 ? before : y;
    if (h === undefined) return undefined;
    if (h > 0) before = y;
    y += h;
  }
  return undefined;
}

/** The foot of a block inside the column of blocks, or undefined while it or a block before it has not been measured. */
export function blockFoot(ids: readonly string[], heights: ReadonlyMap<string, number>, id: string | undefined): number | undefined {
  let y = 0;
  for (const b of ids) {
    const h = heights.get(b);
    if (h === undefined) return undefined;
    y += h;
    if (b === id) return y;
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

/**
 * The first block whose top is in the reading area at scroll offset `scrollY` (`view` tall): where Listen starts (PR 194
 * review U2), not the block cut at the top edge, whose start the doctor has scrolled past. When no block's top is in
 * view (one long block fills the screen), the block on the reading line. Never one in the margin (no height of its own):
 * that stands where the block before it starts.
 */
export function firstBlockInView(ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, scrollY: number, view: number): string | undefined {
  let y = base;
  for (const id of ids) {
    const h = heights.get(id);
    if (y >= scrollY - 1 && h !== 0) return view > 0 && y > scrollY + view ? blockAtLine(ids, heights, base, scrollY) : id;
    if (h === undefined) break;
    y += h;
  }
  return blockAtLine(ids, heights, base, scrollY);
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

/** How far above its ring a whole thing's number reaches (half of the number and its gap, less the ring's own line). */
const NUMBER_REACH = 10;

/**
 * Where to scroll when Rx shows a whole thing (a table row, a table, a list, a picture, a box; board RxBlockTablePhone,
 * its rule 9): null when its ring, number and all, is already in view, so the page does not move; otherwise the offset
 * that puts the block's own top `under` px below the top of the view. `top`, `height`: the ring's box in the scroll
 * content; `lead`: how far under the ring's top the block starts. A block taller than the view shows its top.
 */
export function wholeOffset(y: number, view: number, top: number, height: number, lead: number, under = 40): number | null {
  if (view > 0 && top - NUMBER_REACH >= y && top + height <= y + view) return null;
  return Math.max(0, top + lead - under);
}

/** How much of the note stays above a video's player when a play link brings it into view: about two lines of text. */
export const PLAYER_ABOVE = 72;

/**
 * Where to scroll when a play link plays a video (R1-159, review U1): null when the player is already wholly in view, so
 * the page, and the link's chip that now reads "Playing 0:12–0:40", stay where they are; otherwise the offset that puts
 * the player `above` px below the top of the view, so the line just above it (often the link's own) stays in sight.
 * `top`, `height`: the player's box in the scroll content. `view` 0 (not known yet): it scrolls.
 */
export function playerOffset(y: number, view: number, top: number, height: number, above = PLAYER_ABOVE): number | null {
  if (view > 0 && top >= y && top + height <= y + view) return null;
  return Math.max(0, top - above);
}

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

/** What must show of the note's end, under its last block, for the end to count as reached. */
const END_SHOWN = 40;

/** Whether the note's last block has its foot in view, with a little of the end under it. False until all are measured. */
export function endInView(ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, scrollY: number, view: number): boolean {
  const foot = view <= 0 ? undefined : blockFoot(ids, heights, ids[ids.length - 1]);
  return foot !== undefined && base + foot + END_SHOWN <= scrollY + view;
}
