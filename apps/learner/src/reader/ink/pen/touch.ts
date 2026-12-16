import type { InkPoint } from '@skillrx/contracts';
import { FINGER_SLOP, PEN_SLOP, pointerOf, strayDot, type Pointer } from './input';
import type { PenTool } from './mode';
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
 *
 * Board PenTouch (R1-173, D-86): while the pen hovers over the glass, any other touch that lands is held and does
 * nothing (no ink, no scroll, no press) until it lifts; while the pen is down, the same, as before. A pointer the system
 * does not report as the pen never draws as one (`pointerOf`: when unsure, scroll). A finger's stroke smaller than a
 * stray dot (`STRAY_DOT_PX`) is thrown away, not saved. Each time the pen is followed the machine says so (`pen`): on a
 * tablet that turns "Draw with a finger" off.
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
  /** The tool in hand: a finger's stray dot is thrown away for ink (the pen, the highlighter), not for the eraser or lasso. */
  tool?: PenTool;
}

export type TouchEvent =
  /**
   * One pointer landed. `tool`: the device's own answer for it (`toolPort.ts`; none is `unknown`); `reported`: Gesture
   * Handler's type for the event; `near`: it landed where the pen hovered.
   */
  | {
      kind: 'down';
      touch: Touch;
      reported: Pointer;
      near: boolean;
      tool?: PointerTool;
      /** The pen is hovering over the glass (`penHovering`). */
      hovering?: boolean;
      /** How many other pointers the system has on the glass as this one lands (none: its reported type is its own). */
      others?: number;
      /**
       * The pen's hover has been heard on this surface (review H1). Without it and without the device's answer (iOS
       * without Pencil hover, Android without the `PointerTool` module) the "when unsure, scroll" rule is off and the
       * reported type decides as before R1-173, so a pen that lands beside a resting palm still writes.
       */
      heard?: boolean;
    }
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
  /** The stroke is thrown away (the touch was taken from the pen, or a finger left a stray dot). */
  | { kind: 'drop' }
  /** The pen landed and is followed (on a tablet, "Draw with a finger" turns off). */
  | { kind: 'pen' };

export interface TouchState {
  /** The pointers this gesture has seen land and not lift, and what each is. */
  down: ReadonlyMap<number, Pointer>;
  /** The one pointer followed: waiting to draw, or drawing. */
  follow: { id: number; pointer: Pointer; from: Touch; drawing: boolean; box: Box } | null;
  /** The gesture holds the touch (activated). */
  held: boolean;
}

/** What the followed pointer's ink spans, in window px. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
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
const boxAt = (p: InkPoint): Box => ({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
const grow = (b: Box, p: InkPoint): Box => ({ x0: Math.min(b.x0, p.x), y0: Math.min(b.y0, p.y), x1: Math.max(b.x1, p.x), y1: Math.max(b.y1, p.y) });
const ACTIVATE = { kind: 'activate' } as const;
const PEN = { kind: 'pen' } as const;
/** Hold the touch, unless it is already held. */
const hold = (s: TouchState): TouchEffect[] => (s.held ? [] : [ACTIVATE]);
/** A finger's stroke too small to be ink she meant, with an ink tool in hand (board PenTouch). */
const stray = (f: NonNullable<TouchState['follow']>, m: TouchMode): boolean => f.pointer === 'touch' && (m.tool === undefined || m.tool === 'pen' || m.tool === 'highlighter') && strayDot(f.box);

export function touchStep(s: TouchState, e: TouchEvent, m: TouchMode): TouchStep {
  switch (e.kind) {
    case 'down':
      return landed(s, e, m);
    case 'move':
      return movedTo(s, e.touches);
    case 'up':
      return lifted(s, e.ids, e.left, m);
    case 'cancel':
      return over(...(s.follow?.drawing ? [{ kind: 'drop' } as const] : []));
  }
}

function landed(s: TouchState, e: Extract<TouchEvent, { kind: 'down' }>, m: TouchMode): TouchStep {
  const t = e.touch;
  const others = [...s.down.keys()].some((id) => id !== t.id);
  const stylusDown = [...s.down].some(([id, p]) => p === 'stylus' && id !== t.id);
  // "Alone" only counts where the pen can be told apart some other way: its hover was heard (review H1).
  const pointer = pointerOf(e.reported, stylusDown, e.near, e.tool, !e.heard || (!others && !e.others));
  // The same id landing again (a new device's stream reuses it) is a new pointer.
  const down = new Map(s.down).set(t.id, pointer);
  const f = s.follow;
  if (f && f.id === t.id && f.drawing) {
    // The pointer that drew landed again (a new stream reusing its id): that stroke is over, and this starts afresh.
    // A new stream is a new gesture: it is not held yet, so it is activated again (review M1).
    const next = landed({ ...s, follow: null, held: false }, e, m);
    return { state: next.state, effects: [{ kind: 'drop' }, ...next.effects] };
  }
  if (f && f.id !== t.id && (f.drawing || f.pointer === 'stylus')) return step({ ...s, down });
  // A resting hand while the pen hovers (board PenTouch): held, so it neither scrolls nor presses, and never drawn with.
  if (pointer !== 'stylus' && e.hovering) return step({ down, follow: null, held: true }, ...hold(s));
  const pen = (drawing: boolean): TouchStep =>
    step({ down, follow: { id: t.id, pointer, from: t, drawing, box: boxAt(t.abs) }, held: true }, ...hold(s), PEN, ...(drawing ? [{ kind: 'draw', from: t } as const] : []));
  if (f && f.id !== t.id) {
    // A finger waits to draw (Draw with a finger): a pen takes over and writes; a second finger gives the page the touch.
    if (pointer === 'stylus') return pen(true);
    return pointer === 'touch' && !s.held ? over({ kind: 'fail' }) : step({ ...s, down });
  }
  if (pointer === 'stylus') return pen(m.open);
  if (pointer === 'touch' && m.open && m.finger && down.size === 1) return step({ down, follow: { id: t.id, pointer, from: t, drawing: false, box: boxAt(t.abs) }, held: s.held });
  // A finger, a palm or a mouse: the page's. The gesture keeps listening, for a pen that lands while it is down.
  return step({ ...s, down, follow: f && f.id === t.id ? null : f });
}

function movedTo(s: TouchState, touches: readonly Touch[]): TouchStep {
  const f = s.follow;
  const t = f && touches.find((x) => x.id === f.id);
  if (!f || !t) return step(s);
  if (f.drawing) return step({ ...s, follow: { ...f, box: grow(f.box, t.abs) } }, { kind: 'point', at: t });
  if (moved(f.from.abs, t.abs) < (f.pointer === 'stylus' ? PEN_SLOP : FINGER_SLOP)) return step(s);
  const next = { ...s, follow: { ...f, drawing: true, box: grow(f.box, t.abs) }, held: true };
  return step(next, ...hold(s), { kind: 'draw', from: f.from }, { kind: 'point', at: t });
}

function lifted(s: TouchState, ids: readonly number[], left: number, m: TouchMode): TouchStep {
  // After `end` or `fail` the gesture has started over: pointers it let go of are not its to finish.
  if (!s.follow && !s.down.size) return step(s);
  const down = new Map(s.down);
  for (const id of ids) down.delete(id);
  const f = s.follow;
  if (f && ids.includes(f.id)) {
    // A finger's stray dot is thrown away, never saved (board PenTouch, "If stray ink still lands").
    if (f.drawing) return over({ kind: stray(f, m) ? 'drop' : 'lift' }, { kind: 'end' });
    // A tap that never drew: a held pen's tap is let go (its press goes through); a finger's is the page's.
    return over({ kind: s.held ? 'end' : 'fail' });
  }
  if (left > 0) return step({ ...s, down });
  return over({ kind: s.held ? 'end' : 'fail' });
}
