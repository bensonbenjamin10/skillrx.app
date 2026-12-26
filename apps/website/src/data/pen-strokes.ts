export type Point = readonly [x: number, y: number];
export type PenTool = 'pen' | 'highlighter' | 'eraser';
export interface Stroke {
  id: number;
  tool: 'pen' | 'highlighter';
  color: string;
  points: Point[];
}

const ERASER = 14;

/** A stroke as a curve through the middles of its points: smooth, with no point left out of it. */
export function pathOf(points: readonly Point[]): string {
  const [first] = points;
  if (!first) return '';
  let d = `M${first.join()}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, q] = [points[i]!, points[i + 1]!];
    d += `Q${p.join()} ${(p[0] + q[0]) / 2},${(p[1] + q[1]) / 2}`;
  }
  return `${d}L${points[points.length - 1]!.join()}`;
}

/** Whether the eraser at `at` touches the stroke anywhere along it, not only at the points the browser reported. */
export function touches(points: readonly Point[], [x, y]: Point): boolean {
  return points.some((q, i) => {
    const a = points[Math.max(0, i - 1)]!;
    const [dx, dy] = [q[0] - a[0], q[1] - a[1]];
    const k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(a[0] + k * dx - x, a[1] + k * dy - y) < ERASER;
  });
}
