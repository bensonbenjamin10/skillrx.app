import { describe, expect, it } from 'vitest';
import { takeSizes } from './sizes';

const size = (width: number, height: number) => ({ width, height });

describe('ink layers measured again (R1-175)', () => {
  const held = new Map([
    ['a', size(600, 120)],
    ['b', size(600, 300)],
    ['c', size(600, 80)],
  ]);

  it('the same size changes nothing: the same sizes come back and nothing is drawn again (the tablet turned at one measure)', () => {
    const r = takeSizes(held, new Map([['a', size(600, 120)], ['b', size(600, 300)]]), () => false);
    expect(r.sizes).toBe(held);
    expect(r.rest.size).toBe(0);
  });

  it('a block on screen is taken at once, one far off waits for the next frame', () => {
    const near = (b: string) => b === 'a';
    const r = takeSizes(held, new Map([['a', size(680, 110)], ['c', size(680, 70)]]), near);
    expect(r.sizes.get('a')).toEqual(size(680, 110));
    expect(r.sizes.get('c')).toEqual(size(600, 80));
    expect([...r.rest.keys()]).toEqual(['c']);
    // The next frame takes the rest.
    expect(takeSizes(r.sizes, r.rest).sizes.get('c')).toEqual(size(680, 70));
  });

  it('a block measured for the first time is taken at once, wherever it is (a new stroke waits for no frame)', () => {
    const r = takeSizes(held, new Map([['d', size(600, 40)]]), () => false);
    expect(r.sizes.get('d')).toEqual(size(600, 40));
    expect(r.rest.size).toBe(0);
  });

  it('with no idea where the screen is, everything is taken at once', () => {
    const r = takeSizes(held, new Map([['c', size(680, 70)]]));
    expect(r.sizes.get('c')).toEqual(size(680, 70));
    expect(held.get('c')).toEqual(size(600, 80));
  });
});
