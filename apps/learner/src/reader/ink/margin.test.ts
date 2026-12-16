import { encodeInkPoints, inkMarginBounds } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decodeInk, placeLine, placeMargin, showAs, sortInk } from './engine';
import { blockWords, boxOf, foldedBlocks, foldedLine, foldMargin, marginInPlace, marginReach, nextFolded, ruleStrip, rulesPath, writtenAt } from './margin';
import { planInk } from './plan';
import { shownKey } from './settle';
import { BLOCKS, EVERY, stroke, TABLET, TABLET_HERE, WEB_HERE } from './testInk';

/** A right margin note on b-a: 40 to 200 px right of the column edge, 10 to 30 px down; a left one 150 to 30 px left of it. */
const right = stroke({ side: 'right', points: encodeInkPoints([{ x: 400, y: 100 }, { x: 2000, y: 300 }], inkMarginBounds('right', 680)) });
const left = stroke({ side: 'left', points: encodeInkPoints([{ x: -1500, y: 100 }, { x: -300, y: 120 }], inkMarginBounds('left', 680)) });
const column = stroke();
const lines = decodeInk([right, left, column], [TABLET]).lines;
const [R, L, C] = lines as [(typeof lines)[0], (typeof lines)[0], (typeof lines)[0]];
const plan = (here = TABLET_HERE) => planInk({ lines, blocks: BLOCKS, every: EVERY, here, sizes: new Map([['b-a', { width: 680, height: 100 }]]), stale: false });

describe('reading a margin note (R1-174)', () => {
  it('decodes within the margin bounds and keeps its side', () => {
    expect(lines).toHaveLength(3);
    expect(R.side).toBe('right');
    expect(L.side).toBe('left');
    expect(C.side).toBeUndefined();
    expect(R.points[1]).toEqual({ x: 200, y: 30 });
    // Points past the column's width would be out of bounds for column ink: they are not, for a margin note.
    expect(decodeInk([stroke({ side: 'right', points: right.points })], [TABLET]).skipped).toBe(0);
  });

  it('is never judged by its frame: beside its block at another width, at another text size, and on the web', () => {
    for (const here of [TABLET_HERE, { ...TABLET_HERE, columnWidth: 600 }, { ...TABLET_HERE, textScale: 1.3 }, WEB_HERE]) {
      expect(showAs(R, here)).toBe('margin');
      const p = plan(here);
      expect(p.margin.get('b-a')?.map((l) => l.id)).toEqual([R.id, L.id]);
      expect([...p.cards.values()].flat().map((l) => l.id)).not.toContain(R.id);
    }
    // Column ink at another width still goes to the card.
    expect(showAs(C, WEB_HERE)).toBe('card');
    expect(sortInk(lines, WEB_HERE).margin).toHaveLength(2);
  });

  it('a margin note on a block that changed is dimmed with Delete and Keep it, as any ink', () => {
    const p = planInk({ lines: [{ ...R, fits: false }], blocks: BLOCKS, every: EVERY, here: TABLET_HERE, sizes: new Map(), stale: false });
    expect(p.dimmed.get('b-a')?.[0]?.id).toBe(R.id);
    expect(p.margin.size).toBe(0);
  });

  it('keeps its distance from its column edge: a right note moves with the right edge, a left one stays', () => {
    expect(placeMargin(R, 680).points[0]).toEqual({ x: 720, y: 10 });
    expect(placeMargin(R, 600).points[0]).toEqual({ x: 640, y: 10 });
    expect(placeMargin(L, 600).points[0]).toEqual({ x: -150, y: 10 });
    // As written (a card, My marks, a recall card): beside the column it was written at.
    expect(placeLine(R, { width: 1, height: 1 }).points[0]).toEqual({ x: 720, y: 10 });
  });

  it('stands in the margin where it fits, else folds into the tab, a side at a time; a phone folds all', () => {
    expect(marginReach([R], 680)).toBe(201);
    expect(marginReach([L], 680)).toBe(151);
    const both = [R, L];
    expect(foldMargin(both, { left: 545, right: 545 }, 600).folded).toEqual([]);
    // Upright: 229 each side would hold both; 160 holds the left note and folds the right one.
    expect(foldMargin(both, { left: 160, right: 160 }, 600)).toEqual({ shown: [L], folded: [R] });
    expect(foldMargin(both, { left: 545, right: 545 }, 600, true)).toEqual({ shown: [], folded: [L, R] });
    expect(marginInPlace(new Map([['b-a', both]]), { left: 160, right: 160 }, 600, false).get('b-a')).toEqual([L]);
  });

  it('the phone sheet goes through the folded notes in the note’s order, round to the first', () => {
    const margin = new Map([['b-c', [R]], ['b-a', [L]]]);
    const order = foldedBlocks(margin, BLOCKS, { left: 34, right: 20 }, 336, true);
    expect(order).toEqual(['b-a', 'b-c']);
    expect(nextFolded(order, 'b-a')).toBe('b-c');
    expect(nextFolded(order, 'b-c')).toBe('b-a');
    expect(nextFolded(['b-a'], 'b-a')).toBeNull();
  });

  it('says why it is folded, and quotes the paragraph on a phone', () => {
    expect(foldedLine('upright')).toBe('Written on this tablet held sideways. Turn it to see it in the margin.');
    expect(foldedLine('phone', writtenAt([R, { ...L, at: '2026-12-16T05:00:00.000Z' }]))).toBe('Written on your tablet, 16 Dec. Phones show margin notes here; the pen writes margin notes on a tablet.');
    expect(foldedLine('phone')).toBe('Written on your tablet. Phones show margin notes here; the pen writes margin notes on a tablet.');
    expect(blockWords({ type: 'text', id: 'x', content: [{ text: 'Diagnosis rests on the modified Duke criteria: definite endocarditis needs two major criteria' }] } as never)).toBe('“Diagnosis rests on the modified Duke criteria…”');
  });

  it('draws in its own box, and rules the margins only where there is room to write', () => {
    const box = boxOf([placeMargin(R, 600)])!;
    expect(box.left).toBe(639);
    expect(box.lines[0]!.points[0]!.x).toBe(1);
    expect(ruleStrip('left', { left: 545, right: 545 }, 600)).toEqual({ left: -505, width: 481 });
    expect(ruleStrip('right', { left: 545, right: 545 }, 600)).toEqual({ left: 624, width: 481 });
    expect(ruleStrip('right', { left: 100, right: 100 }, 600)).toBeNull();
    expect(rulesPath(100, 60)).toBe('M0 27H100M0 54H100');
  });

  it('a side changes what is on screen (the reading place is held)', () => {
    expect(shownKey([R], false)).not.toBe(shownKey([{ ...R, side: undefined }], false));
  });
});
