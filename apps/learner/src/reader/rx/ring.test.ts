import { describe, expect, it } from 'vitest';
import { BLOCK_SPACE, clearAbove, ringAround, ringOfBlock, ringOfBox, ringOfCard, ringOfRow, ringOfTable } from './ring';

describe('Rx’s ring round a whole thing (boards RxBlockStates, RxBlockRowPhone, RxBlockRowTablet)', () => {
  it('a block with its own edge: 3 px clear, then the 2 px line; the radius is the block’s plus 5', () => {
    expect(ringOfBox(12)).toEqual({ box: { top: -5, left: -5, right: -5, bottom: -5 }, radius: 17, numberY: 1, lead: 5 });
    // A picture (radius 14): the number takes the corner, its centre on the ring's line.
    expect(ringOfBox(14)).toMatchObject({ radius: 19, numberY: 1 });
  });

  it('a block that is only text: 6 px clear, radius 14, the number on the corner', () => {
    expect(ringOfBlock('list', 1)).toEqual({ box: { top: -8, left: -8, right: -8, bottom: -8 }, radius: 14, numberY: 1, lead: 8 });
    expect(ringOfBlock('pearl', 1)).toEqual(ringOfBlock('list', 1));
  });

  it('on a phone a pearl or a mnemonic runs to the margin on its rule: the 3 px ring, so the number keeps clear of the screen’s edge', () => {
    for (const type of ['pearl', 'mnemonic']) expect(ringOfBlock(type, 1, true)).toEqual({ box: { top: -5, left: -5, right: -5, bottom: -5 }, radius: 11, numberY: 1, lead: 5 });
    // A list is words: it does not move to the margin, and keeps its 6 px.
    expect(ringOfBlock('list', 1, true)).toEqual(ringOfBlock('list', 1));
    // A box with an edge has the 3 px ring everywhere.
    expect(ringOfBlock('trap', 1, true)).toEqual(ringOfBlock('trap', 1));
  });

  it('a box with its own padding: the number sits beside its first line, on the ring’s left line', () => {
    // A Trap: 11 px of padding, an 18 px label line. From the ring's outer top: 3 clear + 2 line + 11 + 9.
    expect(ringOfBlock('trap', 1)).toMatchObject({ radius: 17, numberY: 25 });
    // Larger text: the line is taller, the number follows its middle.
    expect(ringOfBlock('trap', 2)!.numberY).toBe(34);
  });

  it('a table’s row on a phone is its card: laid out inside the card’s 1 px edge, the number beside the row’s name', () => {
    expect(ringOfCard(12, 23)).toEqual({ box: { top: -6, left: -6, right: -6, bottom: -6 }, radius: 17, numberY: 5 + 1 + 12 + 11.5, lead: 5 });
  });

  it('a whole table: the ring clears its title line by 10 px on top, 3 px elsewhere', () => {
    // The title line is cleared by what the gap to the block above leaves (14 less 8), so the corner number does not touch that block.
    expect(ringOfTable(true)).toEqual({ box: { top: -8, left: -5, right: -5, bottom: -5 }, radius: 17, numberY: 1, lead: 8 });
    expect(ringOfTable(false).box.top).toBe(-5);
  });

  it('a row of a real table: on the row’s own lines, its sides 3 px outside the frame, radius 6', () => {
    const row = { y: 120, height: 80, pad: 9, nameLine: 21 };
    expect(ringOfRow({ ...row, last: false, runsOn: false })).toEqual({ box: { top: 120, left: -5, right: -5, height: 81 }, radius: 6, numberY: 20.5, lead: 0 });
    // The last row's own line is the frame's edge, one pixel further down.
    expect(ringOfRow({ ...row, last: true, runsOn: false }).box.height).toBe(82);
    // A table that runs on sideways: the ring is cut at the frame.
    expect(ringOfRow({ ...row, last: false, runsOn: true }).box).toMatchObject({ left: 0, right: 0 });
    // There the number stands 4 px outside the frame, clear of the row's name; a table that fits keeps it on the ring's line.
    expect(ringOfRow({ ...row, last: false, runsOn: true }).numberX).toBe(-4);
    expect(ringOfRow({ ...row, last: false, runsOn: false }).numberX).toBeUndefined();
  });

  it('the clear space above a corner number: what the ring wants, never more than the gap above less 8, never under 2', () => {
    expect(BLOCK_SPACE).toBe(14);
    expect(clearAbove(10)).toBe(6);
    expect(clearAbove(10, 24)).toBe(10);
    expect(clearAbove(3)).toBe(3);
    expect(clearAbove(10, 12)).toBe(4);
    expect(clearAbove(10, 6)).toBe(2);
  });

  it('a paragraph or a heading marked whole is words; a table and a picture draw their own ring', () => {
    for (const type of ['text', 'heading', 'table', 'image', 'labelled-image', 'video', 'media-slot']) expect(ringOfBlock(type, 1)).toBeNull();
    for (const type of ['list', 'summary', 'pearl', 'trap', 'india', 'mnemonic', 'case', 'algorithm', 'question', 'active-lesson']) expect(ringOfBlock(type, 1)).not.toBeNull();
  });

  it('the ring is laid out inside a block’s own border when it is a child of the block', () => {
    expect(ringAround({ gap: 3, radius: 17, border: 1 }).box).toEqual({ top: -6, left: -6, right: -6, bottom: -6 });
  });
});
