import type { InkPoint } from '@skillrx/contracts';

/** Squared distance from p to the segment a–b. */
function segmentDistance2(p: InkPoint, a: InkPoint, b: InkPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  const x = a.x + t * dx - p.x;
  const y = a.y + t * dy - p.y;
  return x * x + y * y;
}

/**
 * Ramer–Douglas–Peucker: the fewest of the points that stay within `epsilon` of the line through all of them (the
 * codec's note: about 0.5 px before a stroke is sent). Keeps the first and last points; iterative, so a long stroke
 * cannot overflow the stack. Points closer than epsilon to their neighbours' line go; corners stay.
 */
export function simplify(points: readonly InkPoint[], epsilon: number): InkPoint[] {
  if (points.length <= 2 || epsilon <= 0) return [...points];
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const eps2 = epsilon * epsilon;
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [from, to] = stack.pop()!;
    let worst = -1;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const d = segmentDistance2(points[i]!, points[from]!, points[to]!);
      if (d > worst) [worst, at] = [d, i];
    }
    if (at !== -1 && worst > eps2) {
      keep[at] = 1;
      stack.push([from, at], [at, to]);
    }
  }
  return points.filter((_, i) => keep[i] === 1);
}

/**
 * Takes the jitter out of raw pen samples: each inner point moves toward its neighbours (weights 1, 2, 1), `passes`
 * times. The first and last points stay where the pen went down and came up, and the count does not change.
 */
export function smooth(points: readonly InkPoint[], passes = 1): InkPoint[] {
  let pts = [...points];
  for (let k = 0; k < passes && pts.length > 2; k++) {
    pts = pts.map((p, i) => {
      if (i === 0 || i === pts.length - 1) return p;
      const a = pts[i - 1]!;
      const b = pts[i + 1]!;
      return { x: (a.x + 2 * p.x + b.x) / 4, y: (a.y + 2 * p.y + b.y) / 4 };
    });
  }
  return pts;
}
