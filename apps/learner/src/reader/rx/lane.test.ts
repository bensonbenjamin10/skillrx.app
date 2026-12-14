import { describe, expect, it } from 'vitest';
import { LANE_NUMBER, laneNumbers, markDrop, sameNumbers } from './lane';

describe('laneNumbers', () => {
  it('centres a number on the middle of its line', () => {
    expect(laneNumbers([{ n: 1, on: true, mid: 13.5 }], LANE_NUMBER)).toEqual([{ n: 1, on: true, top: 6 }]);
  });

  it('gives them from the top down, whatever order they were found in', () => {
    const out = laneNumbers(
      [
        { n: 2, on: false, mid: 95 },
        { n: 1, on: true, mid: 14 },
      ],
      LANE_NUMBER,
    );
    expect(out.map((m) => m.n)).toEqual([1, 2]);
    expect(out[1]!.top).toBe(87);
  });

  it('puts a second number on one line under the first', () => {
    const out = laneNumbers(
      [
        { n: 2, on: false, mid: 14 },
        { n: 1, on: true, mid: 14 },
      ],
      LANE_NUMBER,
    );
    expect(out).toEqual([
      { n: 1, on: true, top: 6 },
      { n: 2, on: false, top: 24 },
    ]);
  });
});

describe('markDrop', () => {
  it('leaves the reader’s mark where it is when no number is on its line', () => {
    expect(markDrop([], LANE_NUMBER)).toBe(0);
    expect(markDrop([{ n: 1, on: true, top: 60 }], LANE_NUMBER)).toBe(0);
  });

  it('puts the mark under a number on the first line: a dot lands on the next line of the note', () => {
    // Board ReaderLayout: the number at 5 to 21, the dot from 36. A dot starts 10 under the block's top.
    expect(10 + markDrop([{ n: 1, on: true, top: 5 }], LANE_NUMBER)).toBe(36);
  });

  it('goes under the last of the numbers that stand in its way', () => {
    const two = laneNumbers(
      [
        { n: 1, on: true, mid: 14 },
        { n: 2, on: true, mid: 14 },
      ],
      LANE_NUMBER,
    );
    expect(markDrop(two, LANE_NUMBER)).toBe(24 + 16 + 5);
  });
});

describe('sameNumbers', () => {
  it('knows a number that moved or changed its look', () => {
    const a = [{ n: 1, on: true, top: 6 }];
    expect(sameNumbers(a, [{ n: 1, on: true, top: 6 }])).toBe(true);
    expect(sameNumbers(a, [{ n: 1, on: false, top: 6 }])).toBe(false);
    expect(sameNumbers(a, [{ n: 1, on: true, top: 7 }])).toBe(false);
    expect(sameNumbers(a, [])).toBe(false);
  });
});
