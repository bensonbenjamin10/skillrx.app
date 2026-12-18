import type { TermRect } from './termRect';

/** The wide card (board LinkPeekTablet): 400 wide, 2 below the term's line, with a pointer that touches the term. */
export const CARD_WIDTH = 400;
export const GAP = 2;
export const POINTER = 8;
/** What the card keeps clear of the window's edges. */
export const EDGE = 16;

export interface FloatPlace {
  left: number;
  /** One of top or bottom: the card hangs under the term, or (near the window's foot) stands above it. */
  top?: number;
  bottom?: number;
  /** The pointer's centre, from the card's left edge. */
  pointerX: number;
  above: boolean;
  /** The most the card may take on its side; it scrolls inside that. Absent until the card is measured. */
  maxHeight?: number;
  /** Neither side has room for the card's head, a few lines and its buttons: it becomes the sheet. */
  sheet?: boolean;
}

/** What the card keeps clear under the reader's bar (design pass on PR 162, F2). */
export const UNDER_BAR = 8;

/**
 * Where the card goes: centred on the term and kept inside the window and clear of the reader's bar (`top`, the bar's
 * foot); under the term when it fits there, otherwise above it (board LinkStates, "Tablet and web, near the bottom").
 * When it fits on neither side (a short window) it takes the side with more room and scrolls inside it; when that room
 * is under `least` (its head, a few lines and its buttons) it becomes the sheet. `height`: the card's own, once measured
 * (0 before). `side`: above (true) or under, when already chosen for this opening.
 */
export function floatPlace(at: TermRect, win: { width: number; height: number; top?: number }, height: number, least = 0, side?: boolean): FloatPlace {
  const width = Math.min(CARD_WIDTH, win.width - 2 * EDGE);
  const centre = at.x + at.width / 2;
  const left = Math.max(EDGE, Math.min(win.width - EDGE - width, centre - width / 2));
  const pointerX = Math.max(20, Math.min(width - 20, centre - left));
  const under = at.y + at.height + GAP + POINTER;
  const bottom = win.height - at.y + GAP + POINTER;
  if (height <= 0) return { left, top: under, pointerX, above: false };
  const ceiling = win.top !== undefined ? win.top + UNDER_BAR : EDGE;
  const roomUnder = win.height - EDGE - under;
  const roomAbove = at.y - GAP - POINTER - ceiling;
  // `side`: the side it took when first measured for this opening, kept as it grows ("Also in" arriving), never a jump.
  const above = side ?? (height > roomUnder && (height <= roomAbove || roomAbove > roomUnder));
  const room = Math.max(0, above ? roomAbove : roomUnder);
  const sheet = height > room && room < least;
  return above ? { left, bottom, pointerX, above, maxHeight: room, sheet } : { left, top: under, pointerX, above, maxHeight: room, sheet };
}

/** A docked card's width at most (design pass on PR 162, F3): a reading measure, inside the note's column. */
export const DOCK_WIDTH = 560;

/**
 * The card docked at the window's foot when it has no room beside its term: centred on the note's column (`centre`),
 * its top no higher than `clear.top` (under the term, moved up under the bar), its foot `EDGE` above the window's foot
 * and any inset there. Its words scroll in what is left.
 */
export function dockPlace(centre: number, win: { width: number; height: number }, clear: { top: number; bottom: number }): FloatPlace {
  return { left: centre, bottom: EDGE + clear.bottom, pointerX: 0, above: false, maxHeight: Math.max(0, win.height - clear.top - EDGE - clear.bottom) };
}
