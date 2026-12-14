import { describe, expect, it } from 'vitest';
import { boxPad, edgeShift, firstColumnShort, markInBox } from './boxEdge';

describe('a box on a phone runs from margin to margin (board ReaderLayout, rules 1 and 2)', () => {
  it('moves a block with an edge into the mark lane, and leaves words where they are', () => {
    for (const type of ['pearl', 'trap', 'india', 'mnemonic', 'summary', 'table', 'case', 'algorithm', 'question', 'active-lesson'] as const) expect(edgeShift(type, 14)).toBe(14);
    for (const type of ['text', 'heading', 'list', 'media-slot'] as const) expect(edgeShift(type, 14)).toBe(0);
  });

  it('leaves pictures and videos to place themselves', () => {
    for (const type of ['image', 'labelled-image', 'video'] as const) expect(edgeShift(type, 14)).toBe(0);
  });

  it('moves nothing on a tablet or the web, where there is no lane', () => {
    expect(edgeShift('trap', 0)).toBe(0);
    expect(boxPad(0, 1)).toBeUndefined();
    expect(markInBox('trap', 0)).toBe(false);
  });

  it('pads a box so its words start on the note’s line: the lane less its own border', () => {
    expect(boxPad(14)).toBe(14);
    expect(boxPad(14, 1)).toBe(13);
    expect(boxPad(14, 3)).toBe(11);
    expect(boxPad(2, 3)).toBe(0);
  });

  it('draws the mark inside a box that opens with a label line, and in the lane otherwise', () => {
    for (const type of ['pearl', 'trap', 'india', 'mnemonic', 'summary', 'case', 'algorithm'] as const) {
      expect(markInBox(type, 14)).toBe(true);
      // A box that carries its mark fills the lane the mark would stand in.
      expect(edgeShift(type, 14)).toBe(14);
    }
    for (const type of ['table', 'question', 'active-lesson', 'text', 'list', 'image'] as const) expect(markInBox(type, 14)).toBe(false);
  });

  it('gives a grid table’s first column what its cell padding lacks, so its words start on the note’s line', () => {
    // Lane 14, a 1 px frame, 12 px of cell padding: 13, one short of 14.
    expect(firstColumnShort(14, 1, 12)).toBe(1);
    expect(firstColumnShort(14, 1, 13)).toBe(0);
    expect(firstColumnShort(14, 1, 16)).toBe(0);
    expect(firstColumnShort(0, 1, 12)).toBe(0);
  });
});
