import type { Block, InkPoint, InkSpace } from '@skillrx/contracts';
import type { InkOrigin, Registry } from '../registry';
import type { InkLine } from '../engine';
import { hitLinesOf, type MeasureOrigins, type RectsNear } from './commit';
import type { HitLine, OriginRect } from './hit';
import { marginHitLines } from './margin';

type Measurable = { measureLayout?: (relativeTo: unknown, ok: (x: number, y: number, width: number, height: number) => void, fail?: () => void) => void };

/** Pictures take `box` ink (shares of their frame); every other block `px`. */
export const spaceOf = (b: Block | undefined): InkSpace => (b?.type === 'image' || b?.type === 'labelled-image' ? 'box' : 'px');

/**
 * Measures blocks' ink origins against the pen's surface view (the note's content, the view the pen's points are
 * measured in), so a point and an origin are in one measure whatever the scroll. A table's origin is inside its own
 * horizontal scroll, so its columns' offset is in the answer (proven on the tablet, R1-171).
 */
export function measureOrigins(surface: unknown, origins: Registry<InkOrigin>, blocks: readonly Block[]): MeasureOrigins {
  const byId = new Map(blocks.map((b) => [b.id, b] as const));
  return (ids) =>
    Promise.all(
      ids.map(
        (block) =>
          new Promise<OriginRect | null>((resolve) => {
            const origin = origins.get(block);
            const view = origin?.view as Measurable | undefined;
            if (!origin || !view?.measureLayout || !surface) return resolve(null);
            view.measureLayout(surface, (x, y, width, height) => resolve({ block, x, y, width, height, own: origin.own, space: spaceOf(byId.get(block)) }), () => resolve(null));
          }),
      ),
    ).then((rs) => rs.filter((r): r is OriginRect => r !== null));
}

/** How far above and below a stroke's first point (px) the blocks it may belong to are looked for. */
export const NEAR_REACH_PX = 600;

/** The blocks whose rect comes within `reach` px of `p` up or down (a wide table's too, when it does). */
export function idsNear(rects: readonly OriginRect[], p: InkPoint, reach = NEAR_REACH_PX): string[] {
  return rects.filter((r) => r.y - reach <= p.y && p.y <= r.y + r.height + reach).map((r) => r.block);
}

/**
 * A stroke's blocks, measured lazily (review M2): every origin is measured once, and kept until the surface's layout
 * changes (`clear`); each stroke then measures afresh only the blocks around its first point, so a table scrolled
 * sideways or a block that moved is read as it is now. With none near (a margin far below the note), the kept ones.
 */
export function originsNear(measure: MeasureOrigins, ids: () => readonly string[]): { near: RectsNear; clear: () => void } {
  let kept: Promise<OriginRect[]> | null = null;
  return {
    near: async (p) => {
      const all = await (kept ??= measure(ids()));
      const around = idsNear(all, p);
      if (!around.length) return all;
      const fresh = await measure(around);
      return fresh.length ? fresh : all;
    },
    clear: () => {
      kept = null;
    },
  };
}

/**
 * Margin notes for the eraser and the lasso (R1-174): each block's row (`MarginInk`'s layer, the block's view in the
 * column) and the notes standing in place beside it now, folded ones left out (a tab's note cannot be met).
 */
export interface MarginSeen {
  rows: Registry<InkOrigin>;
  inPlace: { current: ReadonlyMap<string, readonly InkLine[]> };
}

/** Everything of hers the eraser and the lasso can meet now, in the pen surface's px: ink over the words, and margin notes. */
export function inkHitLines(surface: unknown, origins: Registry<InkOrigin>, blocks: readonly Block[], over: ReadonlyMap<string, readonly InkLine[]>, margin?: MarginSeen): Promise<HitLine[]> {
  const beside = margin?.inPlace.current;
  return Promise.all([
    measureOrigins(surface, origins, blocks)([...over.keys()]).then((rects) => hitLinesOf(over, rects)),
    beside?.size ? measureOrigins(surface, margin!.rows, blocks)([...beside.keys()]).then((rows) => marginHitLines(beside, rows)) : Promise.resolve([]),
  ]).then(([a, b]) => [...a, ...b]);
}

/** How far round a tab a touch still opens it (its target reaches 44, `MarginTab`). */
export const TAB_REACH_PX = 10;

/** The tab under `at` (the pen surface's px), of the blocks given, measured against the surface now; null for none (L2). */
export function tabAtPoint(at: InkPoint, surface: unknown, blocks: readonly string[], tabs: Registry<unknown>): Promise<{ block: string; view: unknown } | null> {
  return Promise.all(
    blocks.map(
      (block) =>
        new Promise<{ block: string; view: unknown } | null>((resolve) => {
          const view = tabs.get(block) as Measurable | undefined;
          if (!view?.measureLayout || !surface) return resolve(null);
          view.measureLayout(
            surface,
            (x, y, width, height) => resolve(at.x >= x - TAB_REACH_PX && at.x <= x + width + TAB_REACH_PX && at.y >= y - TAB_REACH_PX && at.y <= y + height + TAB_REACH_PX ? { block, view } : null),
            () => resolve(null),
          );
        }),
    ),
  ).then((hits) => hits.find((h) => h !== null) ?? null);
}
