import { describe, expect, it } from 'vitest';
import { rowBox } from './useRowBoxes';

const rows = [{ id: 'r1' }, { id: 'r2' }, { id: 'r3' }];

describe('rowBox: where a row of a drawn table is, from the rows’ heights', () => {
  it('a row starts under the header row and the rows above it', () => {
    const heights = new Map<string | null, number>([[null, 36], ['r1', 60], ['r2', 81], ['r3', 40]]);
    expect(rowBox(heights, rows, 'r1')).toEqual({ y: 36, height: 60 });
    expect(rowBox(heights, rows, 'r3')).toEqual({ y: 177, height: 40 });
  });

  it('a row above grew (larger text, a narrower window): the rows under it move down by as much', () => {
    const heights = new Map<string | null, number>([[null, 36], ['r1', 60], ['r2', 81], ['r3', 40]]);
    heights.set('r1', 102);
    expect(rowBox(heights, rows, 'r2')).toEqual({ y: 138, height: 81 });
  });

  it('unknown until the header and every row above are laid out, and the row itself', () => {
    expect(rowBox(new Map([['r1', 60]]), rows, 'r1')).toBeNull();
    expect(rowBox(new Map<string | null, number>([[null, 36], ['r2', 81]]), rows, 'r2')).toBeNull();
    expect(rowBox(new Map<string | null, number>([[null, 36], ['r1', 60]]), rows, 'r2')).toBeNull();
  });

  it('a row the table does not have has no box', () => {
    expect(rowBox(new Map<string | null, number>([[null, 36], ['r1', 60], ['r2', 81], ['r3', 40]]), rows, 'gone')).toBeNull();
  });
});
