import { describe, expect, it } from 'vitest';
import { lineOf, placeAt, sectionAt } from './place';

const upright = [{ n: 1, top: 100 }, { n: 2, top: 500 }, { n: 3, top: 1500 }];
/** The same list turned on its side: narrower, so every row is taller. */
const side = [{ n: 1, top: 150 }, { n: 2, top: 750 }, { n: 3, top: 2250 }];

describe('a place in a part’s list', () => {
  it('is a section and how far through it, and stands at the same rows once their heights change', () => {
    const p = placeAt(upright, 1900, 1000);
    expect(p).toEqual({ n: 2, share: 0.5 });
    expect(lineOf(side, 2850, p)).toBe(1500);
    expect(lineOf(upright, 1900, placeAt(side, 2850, 1500))).toBe(1000);
  });
  it('at the top is the first section’s head', () => {
    expect(placeAt(upright, 1900, 100)).toEqual({ n: 1, share: 0 });
    expect(lineOf(side, 2850, { n: 1, share: 0 })).toBe(150);
  });
  it('in a part with no sections is a share of the whole list', () => {
    expect(lineOf([], 2000, placeAt([], 1000, 250))).toBe(500);
  });
  it('is the top when a filter has taken its section away', () => {
    expect(lineOf(upright, 1900, { n: 9, share: 0.5 })).toBe(0);
    expect(sectionAt(upright, 20)).toBeNull();
  });
});
