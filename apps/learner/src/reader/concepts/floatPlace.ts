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
}

/**
 * Where the card goes: centred on the term and kept inside the window; under the term when it fits there, otherwise
 * above it (board LinkStates, "Tablet and web, near the bottom"). When it fits on neither side (a short window) it takes
 * the side with more room and scrolls inside it. `height`: the card's own, once measured (0 before).
 */
export function floatPlace(at: TermRect, win: { width: number; height: number }, height: number): FloatPlace {
  const width = Math.min(CARD_WIDTH, win.width - 2 * EDGE);
  const centre = at.x + at.width / 2;
  const left = Math.max(EDGE, Math.min(win.width - EDGE - width, centre - width / 2));
  const pointerX = Math.max(20, Math.min(width - 20, centre - left));
  const under = at.y + at.height + GAP + POINTER;
  const bottom = win.height - at.y + GAP + POINTER;
  if (height <= 0) return { left, top: under, pointerX, above: false };
  const roomUnder = win.height - EDGE - under;
  const roomAbove = at.y - GAP - POINTER - EDGE;
  const above = height > roomUnder && (height <= roomAbove || roomAbove > roomUnder);
  const room = Math.max(0, above ? roomAbove : roomUnder);
  return above ? { left, bottom, pointerX, above, maxHeight: room } : { left, top: under, pointerX, above, maxHeight: room };
}
