import { describe, expect, it } from 'vitest';
import type { OriginRect } from './hit';
import { idsNear, originsNear } from './measure';

const rect = (block: string, y: number, height = 100): OriginRect => ({ block, x: 0, y, width: 600, height, own: false, space: 'px' });
const NOTE = Array.from({ length: 40 }, (_, i) => rect(`b-${i}`, i * 200));

describe('a stroke measures only the blocks around it (M2)', () => {
  it('the blocks within reach of its first point, up or down', () => {
    expect(idsNear(NOTE, { x: 10, y: 4050 }, 300)).toEqual(['b-19', 'b-20', 'b-21']);
  });

  it('measures the whole note once, then only what is near each stroke, until the layout changes', async () => {
    const asked: number[] = [];
    let shift = 0;
    const measure = async (ids: readonly string[]) => {
      asked.push(ids.length);
      return NOTE.filter((r) => ids.includes(r.block)).map((r) => ({ ...r, y: r.y + shift }));
    };
    const o = originsNear(measure, () => NOTE.map((r) => r.block));
    await o.near({ x: 10, y: 4050 });
    await o.near({ x: 10, y: 100 });
    expect(asked[0]).toBe(40);
    expect(asked.slice(1).every((n) => n < 10)).toBe(true);
    // A block near the stroke moved since the note was first measured: the stroke reads where it is now.
    shift = 50;
    expect((await o.near({ x: 10, y: 4050 })).find((r) => r.block === 'b-20')?.y).toBe(4050);
    o.clear();
    await o.near({ x: 10, y: 100 });
    expect(asked[asked.length - 2]).toBe(40);
  });

  it('with no block near (far below the note), the kept ones', async () => {
    const o = originsNear(async (ids) => NOTE.filter((r) => ids.includes(r.block)), () => NOTE.map((r) => r.block));
    expect(await o.near({ x: 0, y: 99_999 })).toHaveLength(40);
  });
});
