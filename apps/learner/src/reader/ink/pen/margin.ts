import type { InkPoint, InkSide } from '@skillrx/contracts';
import { placeMargin, type InkLine } from '../engine';
import { isTap } from '../lasso/loop';
import { contains, type HitLine, type OriginRect } from './hit';

/**
 * Writing in the margin on a tablet (R1-174; pen margin boards, D-86, rules 1 to 3). Pure.
 *
 * A block's ROW is the block's whole view in the column (`MarginInk`'s layer: the column's width, from the block's top to
 * the next block's, the space under it included). A margin note's x is from the row's left or right edge (the column's
 * edges), its y from the row's top, so it follows its paragraph through rotation, text size and reflow.
 */
export interface MarginTarget {
  block: string;
  side: InkSide;
  /** The block's row, measured from the pen's surface. */
  row: OriginRect;
}

/** The row beside height `y`: the one that holds it (a gap is the row above's, its space under it), else the nearest. */
export function rowAt(y: number, rows: readonly OriginRect[]): OriginRect | null {
  let best: OriginRect | null = null;
  let near = Infinity;
  for (const r of rows) {
    const d = y < r.y ? r.y - y : y > r.y + r.height ? y - r.y - r.height : 0;
    if (d < near) [near, best] = [d, r];
  }
  return best;
}

/**
 * Where a stroke that starts at `p` goes: a margin note when it starts outside the column, beside a block, and on no
 * block's ink origin (a wide table runs past the column into the margin: ink on it stays the table's). Null: the
 * column's ink, as before. `rects`: the ink origins near `p`; `rows`: the blocks' rows near it.
 */
export function marginOf(p: InkPoint, rects: readonly OriginRect[], rows: readonly OriginRect[]): MarginTarget | null {
  if (!rows.length || rects.some((r) => contains(r, p))) return null;
  const column = rows[0]!;
  const side: InkSide | null = p.x < column.x ? 'left' : p.x > column.x + column.width ? 'right' : null;
  if (!side) return null;
  const row = rowAt(p.y, rows);
  return row ? { block: row.block, side, row } : null;
}

/** The rect a margin note's points are measured from: its row's top, at the column edge of its side; always `px`. */
export const marginRect = (t: MarginTarget): OriginRect => ({ ...t.row, x: t.side === 'left' ? t.row.x : t.row.x + t.row.width, own: false, space: 'px' });

/** The margin notes standing in place now, in the pen surface's px, for the eraser and the lasso (beside each row). */
export function marginHitLines(margin: ReadonlyMap<string, readonly InkLine[]>, rows: readonly OriginRect[]): HitLine[] {
  const out: HitLine[] = [];
  for (const r of rows) {
    for (const l of margin.get(r.block) ?? []) {
      const p = placeMargin(l, r.width);
      out.push({ id: l.id, width: p.width, points: p.points.map((q) => ({ x: q.x + r.x, y: q.y + r.y })) });
    }
  }
  return out;
}

/**
 * Whether a pen stroke was a tap on a folded note's tab (review L2): with the tools out a pen tap on the tab opens the
 * note, as a finger's does, and leaves no dot in the margin. `since`: when the pen went down; `tabAt`: `InkProvider`'s
 * test, which opens the tab it hits.
 */
export async function tapsTab(points: readonly InkPoint[], since: number, surface: unknown, tabAt: ((at: InkPoint, surface: unknown) => Promise<boolean>) | null | undefined, now = Date.now()): Promise<boolean> {
  const a = points[0];
  const b = points[points.length - 1];
  if (!a || !b || !tabAt || !isTap({ ...a, t: since }, { ...b, t: now })) return false;
  return tabAt(a, surface);
}
