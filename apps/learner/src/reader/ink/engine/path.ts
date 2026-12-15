import type { InkPoint } from '@skillrx/contracts';

/** Numbers in a path, to a hundredth of a px: finer than any screen draws, and short to build. */
const r = (n: number): string => String(Math.round(n * 100) / 100);

/**
 * A stroke's points as one SVG path string, drawn with a round cap and join at the stroke's width: both painters take
 * it (the web's `<path d>`, Skia's `Path.MakeFromSVGString`). The line runs through the midpoints of its points with
 * each point as a quadratic control, so a hand-drawn curve is smooth without leaving the points it was drawn through
 * by more than half a segment. One point is a dot (a line a hundredth of a px long, which a round cap draws as a disc).
 * The contract carries no pressure (format 1 is x and y), so the width is the stroke's own, end to end.
 */
export function inkPath(points: readonly InkPoint[]): string {
  const [first] = points;
  if (!first) return '';
  if (points.length === 1) return `M${r(first.x)} ${r(first.y)}L${r(first.x + 0.01)} ${r(first.y)}`;
  if (points.length === 2) return `M${r(first.x)} ${r(first.y)}L${r(points[1]!.x)} ${r(points[1]!.y)}`;
  let d = `M${r(first.x)} ${r(first.y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]!;
    const n = points[i + 1]!;
    d += `Q${r(p.x)} ${r(p.y)} ${r((p.x + n.x) / 2)} ${r((p.y + n.y) / 2)}`;
  }
  const last = points[points.length - 1]!;
  return `${d}L${r(last.x)} ${r(last.y)}`;
}
