import type { FilmLayer, Shape } from '@skillrx/contracts';

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** How many numbers each path command takes, and which of them are a point's (the last two; an arc's radii are not). */
const TAKES: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** The points a path goes through or leans towards: a little more than its true edge, near enough to turn it about its middle. */
function pathPoints(d: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let x = 0;
  let y = 0;
  let from: [number, number] = [0, 0];
  for (const [, c, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const C = c!.toUpperCase();
    const rel = c !== C;
    const n = TAKES[C] ?? 0;
    const nums = (rest!.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    if (C === 'Z') [x, y] = from;
    for (let i = 0; n && i + n <= nums.length; i += n) {
      const a = nums.slice(i, i + n);
      const [ox, oy] = rel ? [x, y] : [0, 0];
      if (C === 'H') x = ox + a[0]!;
      else if (C === 'V') y = oy + a[0]!;
      else {
        if (C !== 'A') for (let k = 0; k < n - 2; k += 2) out.push([ox + a[k]!, oy + a[k + 1]!]);
        x = ox + a[n - 2]!;
        y = oy + a[n - 1]!;
      }
      out.push([x, y]);
      if (C === 'M' && i === 0) from = [x, y];
    }
  }
  return out;
}

function shapeBox(s: Shape): Box {
  if (s.kind === 'rect') return { x0: s.x, y0: s.y, x1: s.x + s.w, y1: s.y + s.h };
  if (s.kind === 'ellipse') return { x0: s.cx - s.rx, y0: s.cy - s.ry, x1: s.cx + s.rx, y1: s.cy + s.ry };
  if (s.kind === 'text') {
    const w = s.say.length * s.size * 0.56;
    const x0 = s.anchor === 'start' ? s.x : s.anchor === 'end' ? s.x - w : s.x - w / 2;
    return { x0, y0: s.y - s.size * 0.74, x1: x0 + w, y1: s.y };
  }
  const p = pathPoints(s.d);
  return { x0: Math.min(...p.map((q) => q[0])), y0: Math.min(...p.map((q) => q[1])), x1: Math.max(...p.map((q) => q[0])), y1: Math.max(...p.map((q) => q[1])) };
}

/** The room a layer takes as it is drawn. */
export function boxOf(layer: Pick<FilmLayer, 'shapes'>): Box {
  const all = layer.shapes.map(shapeBox);
  return { x0: Math.min(...all.map((b) => b.x0)), y0: Math.min(...all.map((b) => b.y0)), x1: Math.max(...all.map((b) => b.x1)), y1: Math.max(...all.map((b) => b.y1)) };
}

/** What a layer turns and grows about: as given, or its middle; one that stretches or is raised holds its left or its foot. */
export function pivotOf(layer: FilmLayer): { x: number; y: number } {
  if (layer.pivot) return layer.pivot;
  const b = boxOf(layer);
  const mid = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
  return layer.enter === 'stretch' ? { ...mid, x: b.x0 } : layer.enter === 'raise' ? { ...mid, y: b.y1 } : mid;
}
