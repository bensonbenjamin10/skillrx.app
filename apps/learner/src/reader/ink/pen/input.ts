/**
 * Pen or finger (Benson's tablet test, 15 Dec: the pen writes, fingers move the page, never both at once). Pure: the
 * native input adapter (`PenArea.native.tsx`) asks this for every touch sequence, and does what it says.
 *
 * - A pen (stylus) always writes. With the tools open it writes from the moment it touches (a tap is a dot); with
 *   them closed it writes once it has moved `PEN_SLOP` px, so a pen's tap on a question's option still presses it, and
 *   its first stroke opens the tools.
 * - A finger scrolls, unless "Draw with a finger" is on: then one finger draws once it has moved `FINGER_SLOP` px, and
 *   a second finger before that gives the touch to the page (two fingers scroll).
 * - Once drawing, the one pointer that draws is followed and every other touch is ignored; the page does not move
 *   while the pen is down (the gesture holds the touch), so she lifts the pen to scroll.
 */
export type Pointer = 'stylus' | 'touch' | 'other';
/** `draw`: take the touch and draw; `wait`: not yet decided; `pass`: the page has it (scroll, links, selection). */
export type InputVerdict = 'draw' | 'wait' | 'pass';

export const PEN_SLOP = 2;
export const FINGER_SLOP = 4;

export interface InputMode {
  open: boolean;
  finger: boolean;
}

/** The first touch of a sequence. */
export function firstTouch(m: InputMode, pointer: Pointer, touches: number): InputVerdict {
  if (pointer === 'stylus') return m.open ? 'draw' : 'wait';
  if (pointer === 'touch' && m.open && m.finger && touches === 1) return 'wait';
  return 'pass';
}

/** A touch that is waiting: it has moved `moved` px from where it came down, with `touches` on the screen. */
export function whileWaiting(pointer: Pointer, moved: number, touches: number): InputVerdict {
  if (pointer !== 'stylus' && touches > 1) return 'pass';
  return moved >= (pointer === 'stylus' ? PEN_SLOP : FINGER_SLOP) ? 'draw' : 'wait';
}
