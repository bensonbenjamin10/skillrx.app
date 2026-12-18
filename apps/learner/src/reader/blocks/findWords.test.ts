import { describe, expect, it } from 'vitest';
import { cutFound, findRanges, findTerms } from './findWords';

describe('Found words in a note', () => {
  it('finds each term, case aside, without overlaps', () => {
    expect(findTerms('  Ferritin  a ferritin ')).toEqual(['ferritin']);
    expect(findRanges('Ferritin high; ferritin low', ['ferritin'])).toEqual([[0, 8], [15, 23]]);
    expect(findRanges('ferritins', ['ferritin', 'ferritins'])).toEqual([[0, 9]]);
    expect(findRanges('nothing', [])).toEqual([]);
    expect(findRanges('ferritin is in the blood', ['in'])).toEqual([[12, 14]]);
  });

  it('cuts runs at the found words and keeps their own style', () => {
    const pieces = cutFound([{ text: 'Very high ' }, { text: 'ferritin is', bold: true }], [[10, 18]]);
    expect(pieces).toEqual([
      { spans: [{ text: 'Very high ' }], found: false },
      { spans: [{ text: 'ferritin', bold: true }], found: true },
      { spans: [{ text: ' is', bold: true }], found: false },
    ]);
    // A word across two runs is one found piece.
    expect(cutFound([{ text: 'ferr' }, { text: 'itin', italic: true }], [[0, 8]])).toEqual([{ spans: [{ text: 'ferr' }, { text: 'itin', italic: true }], found: true }]);
  });
});
