import type { InkPoint } from '@skillrx/contracts';
import type { HitLine } from '../pen/hit';

/**
 * The lasso's loop (R1-169; boards PenLassoTablet, PenLassoStates): a free loop drawn with the pen, closed from its
 * last point back to its first. Pure: what lies inside it, and where it is. All in the pen surface's px.
 */

/** Share of a stroke's points that must be inside the loop for it to be caught ("mostly inside"). */
export const STROKE_SHARE = 0.6;
/** Share of a word's or a mark's sample points inside the loop ("more than half inside", PenLassoStates). */
export const WORD_SHARE = 0.5;
/** A loop smaller than this across (px), or with less area, is a tap: it catches nothing and lets go. */
export const LOOP_MIN_PX = 16;

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Ray casting: whether `p` is inside the closed polygon `loop` (its last point joins its first). */
export function insideLoop(p: InkPoint, loop: readonly InkPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[i]!;
    const b = loop[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** The share (0 to 1) of `points` inside the loop; 0 for none. */
export function shareInside(points: readonly InkPoint[], loop: readonly InkPoint[]): number {
  if (!points.length || loop.length < 3) return 0;
  let n = 0;
  for (const p of points) if (insideLoop(p, loop)) n++;
  return n / points.length;
}

/** The box round some points; null for none. */
export function boundsOf(points: readonly InkPoint[]): Bounds | null {
  if (!points.length) return null;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/** The loop's area (shoelace), whatever way round it was drawn. */
export function loopArea(loop: readonly InkPoint[]): number {
  let s = 0;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) s += (loop[j]!.x + loop[i]!.x) * (loop[j]!.y - loop[i]!.y);
  return Math.abs(s) / 2;
}

/** Whether these points make a loop that can catch anything (not a tap, not a flat line). */
export function isLoop(loop: readonly InkPoint[]): boolean {
  const b = boundsOf(loop);
  return !!b && loop.length >= 3 && b.width >= LOOP_MIN_PX && b.height >= LOOP_MIN_PX / 2 && loopArea(loop) >= LOOP_MIN_PX * LOOP_MIN_PX;
}

/** The strokes mostly inside the loop (`STROKE_SHARE` of their points), in the order given. */
export function caughtStrokes(loop: readonly InkPoint[], lines: readonly HitLine[], share = STROKE_SHARE): string[] {
  if (!isLoop(loop)) return [];
  return lines.filter((l) => shareInside(l.points, loop) >= share).map((l) => l.id);
}

/** A touch that went down and up near one spot, quickly: a tap, which lets go of the loop (PenLassoStates; review L6). */
export const TAP_SLOP = 10;
export const TAP_MS = 300;
export function isTap(down: { x: number; y: number; t: number }, up: { x: number; y: number; t: number }): boolean {
  return Math.hypot(up.x - down.x, up.y - down.y) <= TAP_SLOP && up.t - down.t <= TAP_MS;
}
