import { describe, expect, it } from 'vitest';
import { blockAtLine, blockTop, isDoctorsScroll, laterOf, READ_LINE, restoreOffset } from './position';

const ids = ['a', 'b', 'c', 'd'];
const heights = new Map([
  ['a', 120],
  ['b', 300],
  ['c', 80],
  ['d', 500],
]);

describe('reading position', () => {
  it('a block’s top is the sum of the heights above it, unknown while one of them is unmeasured', () => {
    expect(blockTop(ids, heights, 'a')).toBe(0);
    expect(blockTop(ids, heights, 'c')).toBe(420);
    expect(blockTop(ids, new Map([['a', 120]]), 'c')).toBeUndefined();
    expect(blockTop(ids, heights, 'zz')).toBeUndefined();
  });

  it('restoring a block puts that same block on the reading line, whatever sits above the column', () => {
    for (const base of [0, 64, 410])
      for (const id of ids) {
        const y = restoreOffset(base, blockTop(ids, heights, id)!);
        expect(blockAtLine(ids, heights, base, y)).toBe(id);
      }
  });

  it('the reading line moves to the next block only once that block’s top passes it', () => {
    expect(blockAtLine(ids, heights, 0, 0)).toBe('a');
    expect(blockAtLine(ids, heights, 0, 120 - READ_LINE - 1)).toBe('a');
    expect(blockAtLine(ids, heights, 0, 120 - READ_LINE)).toBe('b');
    expect(blockAtLine(ids, heights, 0, 99_999)).toBe('d');
  });

  it('the reader’s own restore is not the doctor scrolling, even when the browser clamps it at the end', () => {
    expect(isDoctorsScroll(800, 800, 5000, 900)).toBe(false);
    expect(isDoctorsScroll(4100, 4600, 5000, 900)).toBe(false);
    expect(isDoctorsScroll(830, 800, 5000, 900)).toBe(true);
    expect(isDoctorsScroll(40, 0, 5000, 900)).toBe(true);
  });

  it('opened at a recall card, the doctor’s own place is the later of where they were and the furthest they reached', () => {
    expect(laterOf(ids, 'b', 'd')).toBe('d');
    expect(laterOf(ids, 'c', null)).toBe('c');
    expect(laterOf(ids, null, 'zz')).toBeNull();
    expect(laterOf(ids, null, null)).toBeNull();
  });
});
