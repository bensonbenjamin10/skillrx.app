import { blockFoot, blockTop } from './position';

/**
 * Her place on the screen held through a change of the window (R1-175: the tablet turned, an iPad or a browser window
 * resized) or of the column (a panel opening, review M4). Pure: block heights and offsets in, an offset out. Heights,
 * not positions, as in `position.ts`.
 *
 * An anchor is a block and how far the view's top is into it (`into`: negative while the block starts below the view's
 * top). Put back, the same words stand at the same place in the view: the block's new top plus the same distance, or,
 * where the block was re-wrapped to another height, the same share of it.
 */
export interface PlaceAnchor {
  id: string;
  /** How far below the block's top the view's top is, in px (negative: the block's top is that far below the view's top). */
  into: number;
  /** The block's height when the anchor was taken; null when it was not measured. */
  height: number | null;
  /** The column's width when the anchor was taken; null when it was not known. */
  width: number | null;
  /** The block itself is held even where it goes to the margin: what a panel was opened from, back in its place as the panel closes. */
  itself?: boolean;
}

/**
 * The anchor at the top of the view (scrolled to `y`, the column of blocks starting at `base` in the scroll content):
 * the block the view's top edge cuts, or the first block below it, and how far into it the edge is. Null while the view's
 * top is above the first block (the note's title and trust line are on screen: the page stays at its top) or nothing
 * under it is measured yet. `width` is the column's width now.
 */
export function anchorAtTop(ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, y: number, width: number | null = null): PlaceAnchor | null {
  if (y < base + 1) return null;
  let top = base;
  for (const id of ids) {
    const h = heights.get(id);
    if (h === undefined) return null;
    if (y < top + h) return { id, into: y - top, height: h, width };
    top += h;
  }
  return null;
}

/**
 * The anchor that holds block `id` where it stands on the screen now (scrolled to `y`, the column `width` wide); null
 * while it is not measured.
 */
export function anchorOfBlock(ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, y: number, id: string, width: number | null = null): PlaceAnchor | null {
  const top = blockTop(ids, heights, id);
  if (top === undefined) return null;
  return { id, into: y - (base + top), height: heights.get(id) ?? null, width };
}

/**
 * Where to scroll so the anchor stands where it stood, with the blocks as measured now; undefined while its block or one
 * above it is not measured. With the column now `width` wide: a block re-wrapped to another height by a change of width
 * keeps the same share of it above the view's top (never past its foot), so the words she was reading stay at the top;
 * a block that only grew or shrank at its foot (the width unchanged or unknown) keeps the distance, so its first lines
 * stay put (review M2); a block below the view's top keeps its distance. A block that has gone to the margin leaves the
 * text: what followed it stays where it stood, or the block itself (`itself`) where the panel now closing opened on it.
 */
export function anchoredY(anchor: PlaceAnchor, ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, width: number | null = null): number | undefined {
  const top = blockTop(ids, heights, anchor.id);
  if (top === undefined) return undefined;
  const now = heights.get(anchor.id);
  if (now === 0 && anchor.height && !anchor.itself) return Math.max(0, base + blockFoot(ids, heights, anchor.id)! + anchor.into - anchor.height);
  const rewrapped = anchor.width !== null && width !== null && width !== anchor.width;
  let into = anchor.into;
  if (rewrapped && into > 0 && anchor.height && now !== undefined && now !== anchor.height) {
    into = Math.min(Math.round((into * now) / anchor.height), Math.max(0, now - 1));
  }
  return Math.max(0, base + top + into);
}

/**
 * Whether block `id` is on screen or within a screen of it (scrolled to `y`, the view `view` tall; `around`: screens either side, 0 for on screen only): what is drawn first
 * when the window changes. True while it, a block above it or the view is not measured: unknown is drawn at once.
 */
export function nearView(ids: readonly string[], heights: ReadonlyMap<string, number>, base: number, y: number, view: number, id: string, around = 1): boolean {
  const top = blockTop(ids, heights, id);
  const h = heights.get(id);
  if (top === undefined || h === undefined || view <= 0) return true;
  const from = base + top;
  return from + h >= y - view * around && from <= y + view * (1 + around);
}
