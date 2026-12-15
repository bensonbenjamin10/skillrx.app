import type { Block, InkSpace } from '@skillrx/contracts';
import type { InkOrigin, Registry } from '../registry';
import type { MeasureOrigins } from './commit';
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
