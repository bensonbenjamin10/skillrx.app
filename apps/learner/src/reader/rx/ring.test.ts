import { describe, expect, it } from 'vitest';
import { BLOCK_SPACE, clearAbove, ringAround, ringOfBlock, ringOfBox, ringOfBand, ringOfRow, ringOfTable, spaceUnder } from './ring';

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

  it('a question’s band runs past the words: the ring goes round it, and on a phone stays on the screen', () => {
    expect(ringOfBlock('question', 1)!.box).toEqual({ top: -5, left: -25, right: -25, bottom: -5 });
    const phone = ringOfBlock('question', 1, true)!;
    // The words start 20 in: the ring stands 4 in from the screen's edge, and its number (up to 26 across, kept) is whole on it.
    expect(phone.numberY).toBe(1);
    expect(20 + phone.box.left).toBe(4);
    expect(20 + phone.box.left + phone.numberX!).toBe(14);
  });

  it('a box with its own padding: the number sits beside its first line, on the ring’s left line', () => {
    // A Trap: 11 px of padding, an 18 px label line. From the ring's outer top: 3 clear + 2 line + 11 + 9.
    expect(ringOfBlock('trap', 1)).toMatchObject({ radius: 17, numberY: 25 });
    // Larger text: the line is taller, the number follows its middle.
    expect(ringOfBlock('trap', 2)!.numberY).toBe(34);
  });

  it('a table’s row on a phone runs edge to edge: the ring is inside it, the number on its corner', () => {
    expect(ringOfBand).toEqual({ box: { top: 0, left: 4, right: 4, bottom: 0 }, radius: 6, numberY: 1, numberX: 10, lead: 0 });
  });

  it('a whole table: the ring clears its title line by 10 px on top, 3 px elsewhere', () => {
    // The title line is cleared by what the gap to the block above leaves (14 less 8), so the corner number does not touch that block.
    expect(ringOfTable(true)).toEqual({ box: { top: -8, left: -5, right: -5, bottom: -5 }, radius: 17, numberY: 1, lead: 8 });
    expect(ringOfTable(false).box.top).toBe(-5);
    // A phone's table of rows runs the 20 of the gutter past the words.
    expect(ringOfTable(true, 20, true)).toMatchObject({ box: { left: -16, right: -16 }, numberX: 10 });
  });

  it('the words stand further off a question’s band and a table’s rows than off each other', () => {
    expect(spaceUnder('text', 'text')).toBe(BLOCK_SPACE);
    expect(spaceUnder('text', undefined)).toBe(BLOCK_SPACE);
    expect(spaceUnder('pearl', 'question')).toBe(22);
    expect(spaceUnder('question', 'text')).toBe(22);
    expect(spaceUnder('table', 'text')).toBe(22);
    expect(spaceUnder('text', 'table')).toBe(BLOCK_SPACE);
  });

  it('a real table runs 20 past the words: the ring clears its rows, or on a tablet held upright stands inside the screen’s edges', () => {
    expect(ringOfTable(true, 20).box).toMatchObject({ left: -25, right: -25 });
    const upright = ringOfTable(true, 81, true);
    expect(81 + upright.box.left).toBe(4);
    expect(81 + upright.box.left + upright.numberX!).toBeGreaterThan(14);
  });

  it('a row of a real table: on the row’s own lines, its sides 3 px outside the rows, radius 6', () => {
    const row = { y: 120, height: 80, pad: 9, nameLine: 21 };
    // From the last pixel of the line above it to its own line, its last pixel.
    expect(ringOfRow({ ...row, runsOn: false })).toEqual({ box: { top: 119, left: -5, right: -5, height: 81 }, radius: 6, numberY: 20.5, lead: 0 });
    // A table that runs on sideways: the ring is cut at the rows' sides, the number 4 px outside, clear of the row's name.
    expect(ringOfRow({ ...row, runsOn: true })).toMatchObject({ box: { left: 0, right: 0 }, numberX: -4 });
    expect(ringOfRow({ ...row, runsOn: false }).numberX).toBeUndefined();
    // Rows to the screen's edges: the ring and its number stay on the screen, whether or not the table runs on.
    for (const runsOn of [false, true]) expect(ringOfRow({ ...row, runsOn, edge: true })).toMatchObject({ box: { left: 4, right: 4 }, numberX: 10 });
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
