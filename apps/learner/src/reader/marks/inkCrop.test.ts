import { describe, expect, it } from 'vitest';
import { decodeInk } from '../ink/engine';
import { BLOCKS, EVERY, TABLET, stroke } from '../ink/testInk';
import { sectionsOf } from '../model';
import { cropFrame, cropOf, cropX, EARLIER, EARLIER_OPEN, guessLines, inkSaid, marginCrop, pageText, pictureCrop, sameLayout, touchedLines, wordsOfLines, wordsUnder } from './inkCrop';
import { inkRows } from './inkRows';
import { nearRows } from './near';

/** A tablet page: 18/29 at text size 1. */
const L = 29;
/** The layout seam's phone column (`readerColumnIsPhone`): a column under 546. */
const phoneColumn = (w: number) => w < 546;
const at = (...ys: number[]) => ({ points: ys.map((y, i) => ({ x: 10 * i, y })), width: 2 });

describe('My marks: ink rows as crops of the page (R1-178, D-88, boards MarksInk)', () => {
  it('lays the words out as she wrote them: the note face the reader used, at her text size, in the width she wrote at', () => {
    expect(pageText(TABLET, 'b-a', phoneColumn)).toMatchObject({ width: 680, size: 18, line: 29, base: { size: 18, line: 29 }, textScale: 1 });
    // A phone held upright: its column is under 546, the phone's class: 17/27.
    expect(pageText({ ...TABLET, device: 'phone', width: 360, textScale: 1.3 }, 'b-a', phoneColumn)).toMatchObject({ width: 360, size: 17 * 1.3, line: 27 * 1.3 });
    expect(pageText({ ...TABLET, blockWidths: { 'b-a': 612 } }, 'b-a', phoneColumn).width).toBe(612);
  });

  it('a phone on its side wrote at the tablet’s 18/29, though its frame says phone (review M1)', () => {
    // On its side the reader has no Contents (the frame's device is phone) but its window is the tablet's class.
    expect(pageText({ ...TABLET, device: 'phone', width: 600 }, 'b-a', phoneColumn)).toMatchObject({ size: 18, line: 29 });
    expect(pageText({ ...TABLET, device: 'phone', width: 576 }, 'b-a', phoneColumn)).toMatchObject({ size: 18, line: 29 });
    // A frame from a reader with Contents was never in the phone's class, whatever its width.
    expect(pageText({ ...TABLET, device: 'tablet', width: 520 }, 'b-a', phoneColumn)).toMatchObject({ size: 18, line: 29 });
  });

  it('takes the sizes of the typography version she wrote in (R1-266)', () => {
    expect(pageText({ ...TABLET, layout: 2 }, 'b-a', phoneColumn)).toMatchObject({ size: 20, line: 32 });
    expect(pageText({ ...TABLET, layout: 2, device: 'phone', width: 350 }, 'b-a', phoneColumn)).toMatchObject({ size: 18, line: 28 });
  });

  it('shows the part of the lines her ink is on, at the board’s scale, faded where words are cut (review H1)', () => {
    // A 600 page in a row showing 445 of it: ink at the line's start shows from 0, cut at the right.
    expect(cropX({ minX: 20, maxX: 200 }, 600, 445, 23)).toEqual({ x0: 0, fadeLeft: false, fadeRight: true });
    // Underlining the line's last words (500 to 590): moved right to the page's end, cut at the left only.
    expect(cropX({ minX: 500, maxX: 590 }, 600, 445, 23)).toEqual({ x0: 155, fadeLeft: true, fadeRight: false });
    // In the middle-right (300 to 460): just enough to show the ink and the fade's width past it.
    const mid = cropX({ minX: 300, maxX: 460 }, 600, 445, 23);
    expect(mid.x0).toBe(460 + 23 - 445);
    expect(mid).toMatchObject({ fadeLeft: true, fadeRight: true });
    // Ink wider than the row: from its left edge.
    expect(cropX({ minX: 100, maxX: 590 }, 600, 445, 23).x0).toBe(77);
    // A page that fits: nothing moves, nothing fades.
    expect(cropX({ minX: 300, maxX: 330 }, 340, 445, 23)).toEqual({ x0: 0, fadeLeft: false, fadeRight: false });
    expect(cropX(null, 600, 445, 23)).toEqual({ x0: 0, fadeLeft: false, fadeRight: true });
  });

  it('guesses the line count before the words are laid out, so the row does not jump (review L1)', () => {
    expect(guessLines(40, { width: 600, size: 18 })).toBe(1);
    expect(guessLines(300, { width: 600, size: 18 })).toBe(5);
    expect(guessLines(0, { width: 600, size: 18 })).toBe(1);
  });

  it('finds the lines the ink touches: an underline dipping into the gap below counts to its line, a ring by its inside', () => {
    expect(touchedLines([at(L - 2, L - 1)], L, 10)).toEqual({ first: 0, last: 0 });
    // Only in the top fifth of line 1 (an underline drawn low): line 0.
    expect(touchedLines([at(L + 1, L + 3)], L, 10)).toEqual({ first: 0, last: 0 });
    // A ring round words on line 1 whose arc crosses the gap above it: line 1 only.
    expect(touchedLines([at(L + 2, L + 14, 2 * L - 3, L + 14, L + 2)], L, 10)).toEqual({ first: 1, last: 1 });
    // Two strokes on lines 0 and 1.
    expect(touchedLines([at(L - 2), at(2 * L - 2)], L, 10)).toEqual({ first: 0, last: 1 });
    // Ink below the paragraph (its spacing) is on its last line; above it, on its first.
    expect(touchedLines([at(5 * L + 6)], L, 4)).toEqual({ first: 3, last: 3 });
    expect(touchedLines([at(-4)], L, 4)).toEqual({ first: 0, last: 0 });
    expect(touchedLines([], L, 4)).toBeNull();
  });

  it('shows the lines touched and one line of context, at most three', () => {
    // Board row 1: ink on lines 0 and 1, the line after for context.
    expect(cropOf({ first: 0, last: 1 }, 6)).toEqual({ first: 0, count: 3, context: 2 });
    expect(cropOf({ first: 4, last: 4 }, 9)).toEqual({ first: 4, count: 2, context: 5 });
    // Ink on the last line: the context is the line before it.
    expect(cropOf({ first: 5, last: 5 }, 6)).toEqual({ first: 4, count: 2, context: 4 });
    // A one-line paragraph: that line alone.
    expect(cropOf({ first: 0, last: 0 }, 1)).toEqual({ first: 0, count: 1, context: null });
    // Over more than three lines: its first three, no context.
    expect(cropOf({ first: 2, last: 7 }, 10)).toEqual({ first: 2, count: 3, context: null });
    expect(cropOf({ first: 1, last: 3 }, 10)).toEqual({ first: 1, count: 3, context: null });
    // Lines past the paragraph's end are held to it.
    expect(cropOf({ first: 8, last: 9 }, 4)).toEqual({ first: 2, count: 2, context: 2 });
  });

  it('a margin note row shows the paragraph’s first lines, up to three', () => {
    expect(marginCrop(8)).toEqual({ first: 0, count: 3, context: null });
    expect(marginCrop(2)).toEqual({ first: 0, count: 2, context: null });
    expect(marginCrop(0)).toEqual({ first: 0, count: 1, context: null });
  });

  it('crops a picture round its ink, filling the row, inside the picture where it can', () => {
    const box = { width: 400, height: 112 };
    // A ring right of centre on a landscape picture (3:4 high over wide).
    const c = pictureCrop({ minX: 0.55, maxX: 0.65, minY: 0.3, maxY: 0.4 }, 0.75, box);
    const shown = { x0: -c.left / c.scale, x1: (box.width - c.left) / c.scale, y0: -c.top / c.scale, y1: (box.height - c.top) / c.scale };
    expect(shown.x0).toBeLessThan(0.55);
    expect(shown.x1).toBeGreaterThan(0.65);
    expect(shown.y0).toBeLessThan(0.3);
    expect(shown.y1).toBeGreaterThan(0.4);
    expect(shown.x0).toBeGreaterThanOrEqual(0);
    expect(shown.y1).toBeLessThanOrEqual(0.75 + 1e-9);
    // The crop keeps the box's shape.
    expect((shown.x1 - shown.x0) / (shown.y1 - shown.y0)).toBeCloseTo(box.width / box.height);
    // A dot is not zoomed past 30% of the picture's width.
    expect(pictureCrop({ minX: 0.5, maxX: 0.501, minY: 0.2, maxY: 0.201 }, 0.75, { width: 112, height: 112 }).scale).toBeCloseTo(112 / 0.3);
    // Ink near the edge: the crop stays inside the picture.
    expect(pictureCrop({ minX: 0, maxX: 0.05, minY: 0, maxY: 0.05 }, 0.75, box)).toMatchObject({ left: 0, top: 0 });
    // Ink over the whole of a tall picture: never more than the whole picture, centred across.
    const all = pictureCrop({ minX: 0, maxX: 1, minY: 0, maxY: 2 }, 2, box);
    expect(all.scale).toBeCloseTo(112 / 2);
    expect(all.left).toBeCloseTo((400 - 112 / 2) / 2);
  });

  it('reads out the words her ink is on, in reading order', () => {
    const words = wordsOfLines([
      { text: 'Major: typical organisms in two separate blood ', x: 0, width: 460 },
      { text: 'cultures (Staphylococcus aureus), viridans', x: 0, width: 420 },
    ]);
    expect(words.slice(0, 2)).toEqual([
      { text: 'Major:', line: 0, x0: 0, x1: 60 },
      { text: 'typical', line: 0, x0: 70, x1: 140 },
    ]);
    // An underline under "two separate blood" and the start of the next line's "cultures".
    const under = { points: [{ x: 290, y: L - 3 }, { x: 465, y: L - 2 }], width: 2 };
    const next = { points: [{ x: 2, y: 2 * L - 3 }, { x: 70, y: 2 * L - 2 }], width: 2 };
    expect(wordsUnder(words, [next, under], L, 2)).toBe('two separate blood cultures');
    expect(wordsUnder(words, [], L, 2)).toBe('');
  });

  it('says the row as the board does, with where it is, and when it was written on an earlier version', () => {
    expect(inkSaid({ kind: 'words', words: 'two separate blood cultures' }, 'Your ink · Major criteria', false)).toBe('Your ink on: two separate blood cultures · Major criteria');
    expect(inkSaid({ kind: 'picture', words: 'Echo, mitral valve' }, 'Your ink · Picture · Echocardiography', true)).toBe(`Your ink on the picture: Echo, mitral valve · Echocardiography. ${EARLIER}`);
    expect(inkSaid({ kind: 'margin', words: 'Diagnosis rests on' }, 'Margin note · Duke criteria', false)).toBe('Margin note beside: Diagnosis rests on · Duke criteria');
    expect(inkSaid({ kind: 'words', words: '' }, 'Your ink · One', false)).toBeNull();
    // A section titled "Picture" is said (review L6).
    expect(inkSaid({ kind: 'words', words: 'a' }, 'Your ink · Picture', false)).toBe('Your ink on: a · Picture');
  });

  it('changed ink is not read by today’s words, which it was never on (review L3)', () => {
    expect(inkSaid({ kind: 'words', words: 'two separate blood cultures' }, 'Your ink · Major criteria', true)).toBe(`Your ink on an earlier version of this paragraph · Major criteria. ${EARLIER_OPEN}`);
    expect(inkSaid({ kind: 'margin', words: '' }, 'Margin note · Duke', true)).toBe(`Margin note beside an earlier version of this paragraph · Duke. ${EARLIER_OPEN}`);
  });

  it('lays the words out in the frame most of the block’s ink was written in, and draws only the ink written at that page', () => {
    const narrow = { ...TABLET, id: '33333333-3333-4333-8333-333333333333', width: 520 };
    const { lines } = decodeInk([stroke(), stroke({ frame: narrow.id }), stroke({ frame: narrow.id })], [TABLET, narrow]);
    expect(cropFrame(lines)?.id).toBe(narrow.id);
    expect(sameLayout(lines, narrow, 'b-a', phoneColumn).map((l) => l.frame.id)).toEqual([narrow.id, narrow.id]);
    expect(cropFrame([])).toBeNull();
  });

  it('names ink on a picture in its heading; a margin note beside a picture does not say so', () => {
    const spots = [{ block: 'b-photo', changed: false }, { block: 'b-photo', changed: false, margin: true }];
    const rows = inkRows(spots, BLOCKS, sectionsOf(BLOCKS), EVERY, new Map());
    expect(rows.map((r) => r.heading)).toEqual(['Your ink · Picture · Two', 'Margin note · Two']);
  });

  it('draws a row only once it is near the list’s view, keeps it near, and lets it go far away (review M4)', () => {
    const spans = new Map([
      ['a', { y: 0, h: 100 }],
      ['b', { y: 900, h: 100 }],
      ['c', { y: 3000, h: 100 }],
    ]);
    expect(nearRows(spans, { y: 0, h: 0 }, new Set())).toBeNull();
    const first = nearRows(spans, { y: 0, h: 400 }, new Set());
    expect([...first!]).toEqual(['a', 'b']);
    expect(nearRows(spans, { y: 0, h: 400 }, first!)).toBeNull();
    // Scrolled towards c: b is within three views above and stays; a, far above, is let go.
    expect([...nearRows(spans, { y: 2200, h: 400 }, first!)!]).toEqual(['b', 'c']);
    expect([...nearRows(spans, { y: 2600, h: 300 }, new Set(['a', 'b', 'c']))!]).toEqual(['c']);
  });
});
