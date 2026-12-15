import type { InkPoint, InkSpace } from '@skillrx/contracts';

/** A block's ink origin as measured from the pen's surface (the note's content view): where its ink is drawn from. */
export interface OriginRect {
  block: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Its width is the block's own drawn width (a table drawn as a grid): recorded in the frame's `blockWidths`. */
  own: boolean;
  space: InkSpace;
}

const contains = (r: OriginRect, p: InkPoint): boolean => p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;
const distance = (r: OriginRect, p: InkPoint): number => Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.width), Math.max(r.y - p.y, 0, p.y - r.y - r.height));

/**
 * The block a stroke belongs to (contracts: "the block under its first point, else the nearest block"). Under it: the
 * smallest that holds the point (a picture's frame inside the column). Nearest: a margin or a gap between blocks goes
 * to the closest text block; never to a picture, whose ink may not start outside its frame (its caption, M3).
 */
export function blockAt(p: InkPoint, rects: readonly OriginRect[]): OriginRect | null {
  let best: OriginRect | null = null;
  for (const r of rects) if (contains(r, p) && (!best || r.width * r.height < best.width * best.height)) best = r;
  if (best) return best;
  let near = Infinity;
  for (const r of rects) {
    if (r.space === 'box') continue;
    const d = distance(r, p);
    if (d < near) [near, best] = [d, r];
  }
  return best;
}

/** Squared distance from p to the segment a–b. */
function pointSegment2(p: InkPoint, a: InkPoint, b: InkPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  const x = a.x + t * dx - p.x;
  const y = a.y + t * dy - p.y;
  return x * x + y * y;
}

const cross = (o: InkPoint, a: InkPoint, b: InkPoint): number => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
const crosses = (a: InkPoint, b: InkPoint, c: InkPoint, d: InkPoint): boolean => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;

/** The distance between two segments (0 where they cross). */
export function segmentsApart(a: InkPoint, b: InkPoint, c: InkPoint, d: InkPoint): number {
  if (crosses(a, b, c, d)) return 0;
  return Math.sqrt(Math.min(pointSegment2(a, c, d), pointSegment2(b, c, d), pointSegment2(c, a, b), pointSegment2(d, a, b)));
}

/** The eraser's reach around the pen's tip, in px. */
export const ERASER_RADIUS = 12;

/** A stroke as the eraser meets it: its points and width in the pen surface's px. */
export interface HitLine {
  id: string;
  points: readonly InkPoint[];
  width: number;
}

/**
 * The strokes one move of the eraser (from `a` to `b`, a circle of `radius` px) touches: whole strokes (PenStates,
 * "Eraser: whole strokes"). A stroke is touched where any of its segments comes within the radius and half its width.
 */
export function sweepHits(a: InkPoint, b: InkPoint, lines: readonly HitLine[], radius: number): string[] {
  const out: string[] = [];
  for (const l of lines) {
    const reach = radius + l.width / 2;
    const pts = l.points;
    if (pts.length === 1) {
      if (pointSegment2(pts[0]!, a, b) <= reach * reach) out.push(l.id);
      continue;
    }
    for (let i = 1; i < pts.length; i++) {
      if (segmentsApart(a, b, pts[i - 1]!, pts[i]!) <= reach) {
        out.push(l.id);
        break;
      }
    }
  }
  return out;
}
