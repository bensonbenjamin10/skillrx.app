import { encodeInkPoints, inkMarginBounds } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decodeInk, placeLine, placeMargin, showAs, sortInk } from './engine';
import { blockWords, boxOf, foldedBlocks, foldedLine, foldedWhereOf, foldMargin, marginInPlace, marginReach, marginsToWrite, nextFolded, reachOf, ruledWindow, ruleStrip, ruleYs, unfoldMargin, writtenAt } from './margin';
import { tapsTab } from './pen/margin';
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
    expect(ruleYs(0, 60)).toEqual([27, 54]);
    // A window part-way down the note draws the note's own rules, from its top: a line never moves with the window.
    expect(ruleYs(540, 60)).toEqual([0, 27, 54]);
    expect(marginsToWrite({ left: 545, right: 545 }, 600)).toBe(true);
    // A narrow split window has no margin to write in: the hint does not promise one (L12).
    expect(marginsToWrite({ left: 100, right: 100 }, 600)).toBe(false);
  });

  it('a side changes what is on screen (the reading place is held)', () => {
    expect(shownKey([R], false)).not.toBe(shownKey([{ ...R, side: undefined }], false));
  });

  it('folds only when the note is wider than the margin: one written up to the view edge stays (M2)', () => {
    // R reaches 201 past the column: a 201 margin holds it exactly, 200 does not.
    expect(foldMargin([R], { left: 0, right: 201 }, 680).shown).toEqual([R]);
    expect(foldMargin([R], { left: 0, right: 200 }, 680).folded).toEqual([R]);
    // A stroke written 4 px from the right edge of a wide tablet stays where she wrote it.
    const edge = stroke({ side: 'right', points: encodeInkPoints([{ x: 5000, y: 100 }, { x: 5370, y: 140 }], inkMarginBounds('right', 600)) });
    const [E] = decodeInk([edge], [TABLET]).lines;
    expect(marginReach([E!], 600)).toBeLessThanOrEqual(541);
    expect(foldMargin([E!], { left: 545, right: 545 }, 600).shown).toHaveLength(1);
  });

  it('a note that runs across the column into the far margin folds where that margin cannot hold it (L6)', () => {
    const across = stroke({ side: 'right', points: encodeInkPoints([{ x: 300, y: 100 }, { x: -6500, y: 100 }], inkMarginBounds('right', 600)) });
    const [A] = decodeInk([across], [TABLET]).lines;
    // 650 left from the right edge: 50 into the left margin on a 600 column.
    expect(reachOf([A!], 600).far).toBeGreaterThan(50);
    expect(foldMargin([A!], { left: 545, right: 545 }, 600).shown).toHaveLength(1);
    expect(foldMargin([A!], { left: 40, right: 545 }, 600).folded).toHaveLength(1);
  });

  it('Edit with the pen shows a folded note in place, moved just onto the screen, with its ids (M1)', () => {
    const room = { left: 117, right: 117 };
    expect(foldMargin([R, L], room, 600).folded).toHaveLength(2);
    const out = unfoldMargin([R, L], room, 600);
    expect(out.map((l) => l.id)).toEqual([L.id, R.id]);
    expect(reachOf(out.filter((l) => l.side === 'right'), 600).near).toBeCloseTo(117);
    expect(reachOf(out.filter((l) => l.side === 'left'), 600).near).toBeCloseTo(117);
    // The eraser and the lasso meet the edited block's notes; the others stay folded.
    const margin = new Map([['b-a', [R, L]], ['b-b', [R]]]);
    expect([...marginInPlace(margin, room, 600, false, 'b-a').keys()]).toEqual(['b-a']);
    // A note that already fits is not moved.
    expect(unfoldMargin([L], { left: 545, right: 545 }, 600)[0]).toBe(L);
  });

  it('says "held sideways" only for ink written on a tablet of this platform (L3)', () => {
    expect(foldedWhereOf('upright', [R], TABLET.platform)).toBe('upright');
    expect(foldedWhereOf('upright', [{ ...R, frame: { ...R.frame, platform: TABLET.platform === 'ios' ? 'android' : 'ios' } }], TABLET.platform)).toBe('tablet');
    expect(foldedWhereOf('web', [R], 'web')).toBe('web');
  });

  it('rules only round the screen, on whole rules, in steps of half a view (H1)', () => {
    const w = ruledWindow(0, 1058)!;
    expect(w.top).toBe(0);
    expect(w.height % 27).toBe(0);
    const far = ruledWindow(15_000, 1058)!;
    expect(far.top % 27).toBe(0);
    expect(far.top).toBeLessThanOrEqual(15_000 - 529);
    expect(far.top + far.height).toBeGreaterThanOrEqual(15_000 + 1058 + 529);
    // A small scroll inside the step keeps the window (nothing redraws).
    expect(ruledWindow(15_010, 1058)).toEqual(far);
    expect(ruledWindow(0, 0)).toBeNull();
  });

  it('a pen tap on a tab opens it; a stroke or a slow touch is ink (L2)', async () => {
    const hit = async () => true;
    expect(await tapsTab([{ x: 10, y: 10 }, { x: 12, y: 11 }], 1000, null, hit, 1100)).toBe(true);
    expect(await tapsTab([{ x: 10, y: 10 }, { x: 80, y: 11 }], 1000, null, hit, 1100)).toBe(false);
    expect(await tapsTab([{ x: 10, y: 10 }], 1000, null, hit, 2000)).toBe(false);
    expect(await tapsTab([{ x: 10, y: 10 }], 1000, null, null, 1100)).toBe(false);
  });
});
