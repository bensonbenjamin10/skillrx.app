import type { InkPoint } from '@skillrx/contracts';
import type { PointerTool } from './toolPort';

/**
 * Pen or finger, one pointer at a time (Benson's tablet test, 15 Dec: the pen writes, fingers move the page, never both
 * at once). Pure: the touch machine (`touch.ts`) asks this what each new pointer is.
 *
 * Gesture Handler reports one pointer type per gesture, not per pointer: on Android it is read only from the touch that
 * started the sequence (`GestureHandler.kt` sets it on `ACTION_DOWN` and hover), and on iOS from any one of the touches
 * on the glass. So a pen that lands while a thumb or a palm is already down is reported as the finger, and a finger that
 * lands while the pen is down is reported as the pen.
 *
 * The device's own answer comes first (`toolPort.ts`): on Android each pointer's tool, from `MotionEvent`. A finger is a
 * finger and a palm never draws, wherever the pen last hovered; a pen is the pen, whatever rests on the glass. Only when
 * the device does not say (iOS, the web, an older build) do the rules below decide (review H1):
 * - a stylus hovers before it touches, and hover events carry the stylus's own type: a pointer that lands right where
 *   the pen was hovering an instant ago is the pen (`nearHover`, kept tight: on the R1-167 device check a finger that
 *   tapped near where the pen had just hovered drew);
 * - there is one pen: a pointer that lands while the pen is already down is a finger, whatever is reported.
 */
export type Pointer = 'stylus' | 'touch' | 'palm' | 'other';

/** Px a pen moves before its touch is a stroke with the tools closed (a tap still presses an option or a link). */
export const PEN_SLOP = 2;
/** Px one finger moves before it draws, with "Draw with a finger" on. */
export const FINGER_SLOP = 4;

/**
 * How near (dp, Gesture Handler's `absoluteX/Y`) and how soon (ms) after the pen's last hover a landing pointer counts as the pen, when the device
 * does not say. A pen lands where it hovered, the instant its hover ends; a finger near where the pen was is not it.
 */
export const HOVER_NEAR_PX = 16;
export const HOVER_NEAR_MS = 200;

/** Where a stylus last hovered (dp), and when (ms). */
export interface HoverMark {
  at: InkPoint;
  t: number;
}

/** A pointer landing at `abs` (dp) at time `now` lands where the pen was just hovering. */
export function nearHover(hover: HoverMark | null, abs: InkPoint, now: number): boolean {
  if (!hover || now - hover.t > HOVER_NEAR_MS || now < hover.t - HOVER_NEAR_MS) return false;
  return Math.hypot(abs.x - hover.at.x, abs.y - hover.at.y) <= HOVER_NEAR_PX;
}

/**
 * How long (ms) after the pen's last hover update it still counts as hovering over the glass, while its hover has not
 * ended. A pen held still sends few updates; past this the app is unsure, and an unsure touch scrolls.
 */
export const HOVER_HOLD_MS = 500;

/**
 * The pen is hovering over the glass now (board PenTouch, "A resting hand is ignored": while the pen is down, or
 * hovering, every other touch does nothing). `on`: its hover has begun and not ended.
 */
export function penHovering(hover: HoverMark | null, on: boolean, now: number): boolean {
  return on && !!hover && now - hover.t <= HOVER_HOLD_MS && now >= hover.t - HOVER_HOLD_MS;
}

/**
 * A touch starting at `abs` while the pen hovers is a resting hand, unless it lands where the pen was hovering: that is
 * the pen's own landing (review M2), whose tap must still press the option or link under it.
 */
export function restsAt(hover: HoverMark | null, on: boolean, abs: InkPoint, now: number): boolean {
  return penHovering(hover, on, now) && !nearHover(hover, abs, now);
}

/**
 * The largest a finger's stroke may be and still be a stray dot (board PenTouch, "If stray ink still lands": a dot or
 * dash under 3 mm that a finger-sized touch left while the pen was away is not saved). 3 mm in dp (160 to the inch).
 */
export const STRAY_DOT_PX = 19;

/** A stroke whose ink spans this box (window px) is a stray dot when a finger drew it. */
export const strayDot = (box: { x0: number; y0: number; x1: number; y1: number }): boolean => Math.max(box.x1 - box.x0, box.y1 - box.y0) < STRAY_DOT_PX;

/**
 * What a new pointer is. `tool`: the device's own answer for this pointer, if it has one. `reported`: Gesture Handler's
 * type for the event (see above: right for the first pointer, repeated for the rest). `stylusDown`: the pen is already
 * on the glass. `near`: it lands where the pen was hovering. `alone`: nothing else is on the glass, so the reported type
 * is this pointer's own.
 *
 * "When unsure, scroll" (board PenTouch): without the device's answer, a pointer is the pen only when the system says so
 * for it: its own report (it landed alone) or the pen's hover where it lands. A pointer that lands beside others and is
 * reported as the pen may be the gesture's type repeated (Android) or another touch's (iOS): it is a finger, and
 * scrolls. A missed stroke costs a second try; stray ink costs trust. The touch machine passes `alone` true when the
 * pen's hover has never been heard (review H1: on an iPad without Pencil hover the pen always lands beside the palm, and
 * the rule would lose every stroke), so there the reported type decides, as before R1-173.
 */
export function pointerOf(reported: Pointer, stylusDown: boolean, near: boolean, tool: PointerTool = 'unknown', alone = true): Pointer {
  switch (tool) {
    case 'stylus':
    case 'eraser':
      return 'stylus';
    case 'finger':
      return 'touch';
    case 'palm':
      return 'palm';
    case 'mouse':
      return 'other';
  }
  if (stylusDown) return reported === 'other' ? 'other' : 'touch';
  if (near) return 'stylus';
  if (reported === 'stylus' && !alone) return 'touch';
  return reported;
}
