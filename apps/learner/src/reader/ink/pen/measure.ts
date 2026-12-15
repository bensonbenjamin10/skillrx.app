import type { Block, InkPoint, InkSpace } from '@skillrx/contracts';
import type { InkOrigin, Registry } from '../registry';
import type { MeasureOrigins, RectsNear } from './commit';
import type { OriginRect } from './hit';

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
