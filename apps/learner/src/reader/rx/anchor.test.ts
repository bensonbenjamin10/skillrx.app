import { RxAnchor } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { anchorKey, pickedFrom, pickedKey, tightRange, wholeWords } from './anchor';

const TEXT = 'Ferritin is often in the thousands, and a low glycosylated fraction makes it more specific.';

describe('a selection in a part of the note', () => {
  it('drops the spaces at its ends', () => {
    expect(tightRange('  ab  ', 0, 6)).toEqual([2, 4]);
    expect(tightRange('ab cd', 2, 3)).toBeNull();
    expect(tightRange('ab', 5, 9)).toBeNull();
  });
  it('words in a paragraph: the block and their range, as the server reads it', () => {
    const p = pickedFrom({ block: 'b-stills' }, TEXT, 0, 34);
    expect(p).toEqual({ anchor: { block: 'b-stills', range: [0, 34] }, quote: 'Ferritin is often in the thousands' });
    expect(pickedFrom({ block: 'b-stills' }, TEXT, 8, 17)).toEqual({ anchor: { block: 'b-stills', range: [9, 17] }, quote: 'is often' });
    expect(RxAnchor.safeParse(p!.anchor).success).toBe(true);
  });
  it('the whole part: no range', () => {
    expect(pickedFrom({ block: 'b-list', part: 'i2' }, ' Nodes and a raised LDH ')).toEqual({ anchor: { block: 'b-list', part: 'i2' }, quote: 'Nodes and a raised LDH' });
    expect(pickedFrom({ block: 'b-list', part: 'i2' }, 'Nodes', 0, 99)!.anchor.range).toBeUndefined();
  });
  it('a table cell keeps its column, with or without a range', () => {
    const cell = pickedFrom({ block: 'b-table', part: 'r2', cell: 0 }, 'Cancer of the kidney', 0, 6)!;
    expect(cell.anchor).toEqual({ block: 'b-table', part: 'r2', cell: 0, range: [0, 6] });
    expect(pickedFrom({ block: 'b-table', part: 'r2', cell: 0 }, 'Cancer', 0, 3)!.anchor).toEqual({ block: 'b-table', part: 'r2', cell: 0 });
    expect(RxAnchor.safeParse(cell.anchor).success).toBe(true);
  });
  it('a selection that starts or ends inside a word takes the whole word', () => {
    expect(wholeWords(TEXT, [2, 15])).toEqual([0, 17]);
    expect(wholeWords(TEXT, [9, 17])).toEqual([9, 17]);
    expect(wholeWords('non-specific signs; Still’s disease', [4, 10])).toEqual([0, 12]);
    expect(wholeWords('non-specific signs; Still’s disease', [22, 24])).toEqual([20, 27]);
    expect(pickedFrom({ block: 'b-stills' }, TEXT, 12, 30)).toEqual({ anchor: { block: 'b-stills', range: [12, 34] }, quote: 'often in the thousands' });
    expect(pickedFrom({ block: 'b-stills' }, TEXT, 3, 5)).toEqual({ anchor: { block: 'b-stills', range: [0, 8] }, quote: 'Ferritin' });
  });
  it('only spaces: nothing to ask about', () => {
    expect(pickedFrom({ block: 'b' }, 'a  b', 1, 3)).toBeNull();
    expect(pickedFrom({ block: 'b' }, '   ')).toBeNull();
  });
  it('names a place and a selection', () => {
    expect(anchorKey({ block: 'b', part: 'r1', cell: 0 })).toBe('b|r1|0');
    expect(pickedKey({ block: 'b', range: [2, 9] })).toBe('b|||2-9');
    expect(pickedKey({ block: 'b' })).not.toBe(pickedKey({ block: 'b', range: [0, 1] }));
  });
});
