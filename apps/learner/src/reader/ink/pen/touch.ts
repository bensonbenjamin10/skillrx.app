import type { InkPoint } from '@skillrx/contracts';
import { FINGER_SLOP, PEN_SLOP, pointerOf, type Pointer } from './input';
import type { PointerTool } from './toolPort';

/**
 * The pen's touch machine (R1-167, review M6): what one gesture over the note does with each pointer. Pure: the native
 * input adapter (`PenSurface.native.tsx`) feeds it Gesture Handler's touch events and does the effects it returns.
 *
 * - A pen writes. With the tools open it draws from the moment it lands (a tap is a dot). With them closed it takes the
 *   touch at once, so the page never moves under it (L2), and draws once it has moved `PEN_SLOP` px; a tap that never
 *   moved is let go, and the option or link under it still gets its press.
 * - A finger moves the page and presses as before. The gesture keeps listening while it is down, so a pen that lands
 *   next to a resting thumb or palm still writes (H1): a finger first never decides for the pen.
 * - "Draw with a finger": one finger draws once it has moved `FINGER_SLOP` px; a second finger before that gives the
 *   touch to the page (two fingers scroll). A pen landing on a waiting finger takes over and writes.
 * - Once something draws, the gesture holds the touch: the page does not move and every other pointer does nothing until
 *   it lifts (Benson's rule: never both at once).
 * Movement is measured in window px, so a page that moves under a waiting pen is not a stroke (L1).
 */
export interface Touch {
  id: number;
  /** In the pen surface's px (the note's content): where ink goes. */
  at: InkPoint;
  /** In window px: how far it moved, and where the live line is painted. */
  abs: InkPoint;
}

export interface TouchMode {
  open: boolean;
  finger: boolean;
}

export type TouchEvent =
  /**
   * One pointer landed. `tool`: the device's own answer for it (`toolPort.ts`; none is `unknown`); `reported`: Gesture
   * Handler's type for the event; `near`: it landed where the pen hovered.
   */
  | { kind: 'down'; touch: Touch; reported: Pointer; near: boolean; tool?: PointerTool }
  | { kind: 'move'; touches: readonly Touch[] }
  /** Pointers lifted; `left`: how many the gesture still has down. */
  | { kind: 'up'; ids: readonly number[]; left: number }
  /** The system took the touch (Gesture Handler cancelled the gesture). */
  | { kind: 'cancel' };

export type TouchEffect =
  /** Hold the touch: the page stops moving and other pointers do nothing. */
  | { kind: 'activate' }
  /** Give the touch to the page (it was never held). */
  | { kind: 'fail' }
  /** Let go of a held touch. */
  | { kind: 'end' }
  /** A stroke starts where `from` landed (the tools open if they were closed). */
  | { kind: 'draw'; from: Touch }
  | { kind: 'point'; at: Touch }
  /** The stroke is done: it becomes a change. */
  | { kind: 'lift' }
  /** The stroke is thrown away (the touch was taken from the pen). */
  | { kind: 'drop' };

export interface TouchState {
  /** The pointers this gesture has seen land and not lift, and what each is. */
  down: ReadonlyMap<number, Pointer>;
  /** The one pointer followed: waiting to draw, or drawing. */
  follow: { id: number; pointer: Pointer; from: Touch; drawing: boolean } | null;
  /** The gesture holds the touch (activated). */
  held: boolean;
}

export const TOUCH_IDLE: TouchState = { down: new Map(), follow: null, held: false };

export interface TouchStep {
  state: TouchState;
  effects: TouchEffect[];
}

const step = (state: TouchState, ...effects: TouchEffect[]): TouchStep => ({ state, effects });
/** After `fail` or `end`, Gesture Handler starts over: pointers still down are not followed by it any more. */
const over = (...effects: TouchEffect[]): TouchStep => step(TOUCH_IDLE, ...effects);
const moved = (a: InkPoint, b: InkPoint): number => Math.hypot(b.x - a.x, b.y - a.y);

export function touchStep(s: TouchState, e: TouchEvent, m: TouchMode): TouchStep {
  switch (e.kind) {
    case 'down':
      return landed(s, e, m);
    case 'move':
      return movedTo(s, e.touches);
    case 'up':
      return lifted(s, e.ids, e.left);
    case 'cancel':
      return over(...(s.follow?.drawing ? [{ kind: 'drop' } as const] : []));
  }
}

function landed(s: TouchState, e: Extract<TouchEvent, { kind: 'down' }>, m: TouchMode): TouchStep {
  const t = e.touch;
  const stylusDown = [...s.down].some(([id, p]) => p === 'stylus' && id !== t.id);
  const pointer = pointerOf(e.reported, stylusDown, e.near, e.tool);
  // The same id landing again (a new device's stream reuses it) is a new pointer.
  const down = new Map(s.down).set(t.id, pointer);
  const f = s.follow;
  if (f && f.id === t.id && f.drawing) {
    // The pointer that drew landed again (a new stream reusing its id): that stroke is over, and this starts afresh.
    const next = landed({ ...s, follow: null }, e, m);
    return { state: next.state, effects: [{ kind: 'drop' }, ...next.effects] };
  }
  if (f && f.id !== t.id) {
    if (f.drawing || f.pointer === 'stylus') return step({ ...s, down });
    // A finger waits to draw (Draw with a finger): a pen takes over and writes; a second finger gives the page the touch.
    if (pointer === 'stylus') return step({ down, follow: { id: t.id, pointer, from: t, drawing: true }, held: true }, ...(s.held ? [] : [{ kind: 'activate' } as const]), { kind: 'draw', from: t });
    return pointer === 'touch' ? over({ kind: 'fail' }) : step({ ...s, down });
  }
  if (pointer === 'stylus') {
    if (m.open) return step({ down, follow: { id: t.id, pointer, from: t, drawing: true }, held: true }, { kind: 'activate' }, { kind: 'draw', from: t });
    return step({ down, follow: { id: t.id, pointer, from: t, drawing: false }, held: true }, { kind: 'activate' });
  }
  if (pointer === 'touch' && m.open && m.finger && down.size === 1) return step({ down, follow: { id: t.id, pointer, from: t, drawing: false }, held: false });
  // A finger, a palm or a mouse: the page's. The gesture keeps listening, for a pen that lands while it is down.
  return step({ ...s, down, follow: f && f.id === t.id ? null : f });
}

function movedTo(s: TouchState, touches: readonly Touch[]): TouchStep {
  const f = s.follow;
  const t = f && touches.find((x) => x.id === f.id);
  if (!f || !t) return step(s);
  if (f.drawing) return step(s, { kind: 'point', at: t });
  if (moved(f.from.abs, t.abs) < (f.pointer === 'stylus' ? PEN_SLOP : FINGER_SLOP)) return step(s);
  const next = { ...s, follow: { ...f, drawing: true }, held: true };
  return step(next, ...(s.held ? [] : [{ kind: 'activate' } as const]), { kind: 'draw', from: f.from }, { kind: 'point', at: t });
}

function lifted(s: TouchState, ids: readonly number[], left: number): TouchStep {
  // After `end` or `fail` the gesture has started over: pointers it let go of are not its to finish.
  if (!s.follow && !s.down.size) return step(s);
  const down = new Map(s.down);
  for (const id of ids) down.delete(id);
  const f = s.follow;
  if (f && ids.includes(f.id)) {
    if (f.drawing) return over({ kind: 'lift' }, { kind: 'end' });
    // A tap that never drew: a held pen's tap is let go (its press goes through); a finger's is the page's.
    return over({ kind: s.held ? 'end' : 'fail' });
  }
  if (left > 0) return step({ ...s, down });
  return over({ kind: s.held ? 'end' : 'fail' });
}
