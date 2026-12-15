import type { InkPoint } from '@skillrx/contracts';

/**
 * Pen or finger, one pointer at a time (Benson's tablet test, 15 Dec: the pen writes, fingers move the page, never both
 * at once). Pure: the touch machine (`touch.ts`) asks this what each new pointer is.
 *
 * Gesture Handler reports one pointer type per gesture, not per pointer: on Android it is read only from the touch that
 * started the sequence (`GestureHandler.kt` sets it on `ACTION_DOWN` and hover), and on iOS from any one of the touches
 * on the glass. So a pen that lands while a thumb or a palm is already down is reported as the finger. Two things tell
 * the pen apart anyway (review H1):
 * - a stylus hovers before it touches, and hover events carry the stylus's own type: a pointer that lands where the
 *   pen was hovering a moment ago is the pen (`nearHover`);
 * - there is one pen: a pointer that lands while the pen is already down is a finger, whatever is reported.
 */
export type Pointer = 'stylus' | 'touch' | 'other';

/** Px a pen moves before its touch is a stroke with the tools closed (a tap still presses an option or a link). */
export const PEN_SLOP = 2;
/** Px one finger moves before it draws, with "Draw with a finger" on. */
export const FINGER_SLOP = 4;

/** How near (window px) and how soon (ms) after the pen's last hover a landing pointer counts as the pen. */
export const HOVER_NEAR_PX = 48;
export const HOVER_NEAR_MS = 500;

/** Where a stylus last hovered (window px), and when (ms). */
export interface HoverMark {
  at: InkPoint;
  t: number;
}

/** A pointer landing at `abs` (window px) at time `now` lands where the pen was just hovering. */
export function nearHover(hover: HoverMark | null, abs: InkPoint, now: number): boolean {
  if (!hover || now - hover.t > HOVER_NEAR_MS || now < hover.t - HOVER_NEAR_MS) return false;
  return Math.hypot(abs.x - hover.at.x, abs.y - hover.at.y) <= HOVER_NEAR_PX;
}

/**
 * What a new pointer is. `reported`: Gesture Handler's type for the event (see above: right for the first pointer,
 * repeated for the rest). `stylusDown`: the pen is already on the glass. `near`: it lands where the pen was hovering.
 */
export function pointerOf(reported: Pointer, stylusDown: boolean, near: boolean): Pointer {
  if (stylusDown) return reported === 'other' ? 'other' : 'touch';
  if (near) return 'stylus';
  return reported;
}
