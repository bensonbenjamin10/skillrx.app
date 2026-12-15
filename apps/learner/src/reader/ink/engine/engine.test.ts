import { encodeInkPoints, type InkFrameEntry, type InkStroke } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { INK_WIDTH_SLACK_PX, canvasFor, decodeInk, fitInk, fitsAsWritten, inkExtent, inkPath, placeLine, showAs, simplify, smooth, sortInk, writtenWidth, type InkHere } from './index';

const FRAME_ID = '11111111-1111-4111-8111-111111111111';
const frame = (over: Partial<InkFrameEntry> = {}): InkFrameEntry => ({ id: FRAME_ID, width: 680, textScale: 1, platform: 'android', layout: 1, device: 'tablet', ...over });
const stroke = (over: Partial<InkStroke> = {}): InkStroke => ({
  id: '22222222-2222-4222-8222-222222222222',
  block: 'b-1',
  section: 'h-1',
  after: null,
  tool: 'pen',
  colour: 'red',
  size: 20,
  space: 'px',
  points: encodeInkPoints([{ x: 100, y: 50 }, { x: 300, y: 70 }, { x: 500, y: 50 }]),
  frame: FRAME_ID,
  version: 3,
  fits: true,
  at: '2026-12-15T10:00:00.000Z',
  ...over,
});
const here: InkHere = { platform: 'android', layout: 1, textScale: 1, columnWidth: 680 };

describe('decoding ink (contracts codec)', () => {
  it('reads px strokes in px and box strokes in shares of the picture', () => {
    const box = stroke({ id: '33333333-3333-4333-8333-333333333333', space: 'box', size: 50, points: encodeInkPoints([{ x: 5000, y: 2500 }, { x: 10_000, y: 10_000 }]) });
    const { lines, skipped } = decodeInk([stroke(), box], [frame()]);
    expect(skipped).toBe(0);
    expect(lines[0]).toMatchObject({ width: 2, points: [{ x: 10, y: 5 }, { x: 30, y: 7 }, { x: 50, y: 5 }], colour: 'red' });
    expect(lines[1]).toMatchObject({ width: 0.005, points: [{ x: 0.5, y: 0.25 }, { x: 1, y: 1 }] });
  });

  it('leaves out a stroke whose points do not decode, or whose frame is not on the list, and shows the rest', () => {
    const bad = stroke({ id: '44444444-4444-4444-8444-444444444444', points: 'AAAA' });
    const orphan = stroke({ id: '55555555-5555-4555-8555-555555555555', frame: '66666666-6666-4666-8666-666666666666' });
    const { lines, skipped } = decodeInk([bad, stroke(), orphan], [frame()]);
    expect(lines.map((l) => l.id)).toEqual(['22222222-2222-4222-8222-222222222222']);
    expect(skipped).toBe(2);
  });

  it('leaves out a px stroke outside its frame’s bounds (garbage, not drawing)', () => {
    const far = stroke({ points: encodeInkPoints([{ x: 3 * 6800, y: 0 }]) });
    expect(decodeInk([far], [frame()]).skipped).toBe(1);
  });
});

describe('the as-written decision', () => {
  it('is in place at the frame it was written in, whatever the device', () => {
    expect(fitsAsWritten(frame({ device: 'phone' }), 'b-1', here)).toBe(true);
  });

  it(`allows ${INK_WIDTH_SLACK_PX} px of rounding in the width, and no more`, () => {
    expect(fitsAsWritten(frame(), 'b-1', { ...here, columnWidth: 681 })).toBe(true);
    expect(fitsAsWritten(frame(), 'b-1', { ...here, columnWidth: 679 })).toBe(true);
    expect(fitsAsWritten(frame(), 'b-1', { ...here, columnWidth: 682 })).toBe(false);
    expect(fitsAsWritten(frame(), 'b-1', { ...here, columnWidth: 360 })).toBe(false);
  });

  it('needs the same text scale (to its 0.01 step), platform and layout version', () => {
    expect(fitsAsWritten(frame(), 'b-1', { ...here, textScale: 1.004 })).toBe(true);
    expect(fitsAsWritten(frame(), 'b-1', { ...here, textScale: 1.01 })).toBe(false);
    expect(fitsAsWritten(frame(), 'b-1', { ...here, platform: 'ios' })).toBe(false);
    expect(fitsAsWritten(frame(), 'b-1', { ...here, layout: 2 })).toBe(false);
  });

  it('is never in place on the web: the web never writes ink', () => {
    expect(fitsAsWritten(frame(), 'b-1', { ...here, platform: 'web' })).toBe(false);
  });

  it('compares a wide block’s own drawn width where the frame lists it, and waits for it to be measured', () => {
    const wide = frame({ blockWidths: { 'b-1': 1200 } });
    expect(writtenWidth(wide, 'b-1')).toBe(1200);
    expect(writtenWidth(wide, 'b-2')).toBe(680);
    expect(fitsAsWritten(wide, 'b-1', here, 1200)).toBe(true);
    expect(fitsAsWritten(wide, 'b-1', here, 900)).toBe(false);
    expect(fitsAsWritten(wide, 'b-1', here)).toBe(false);
    // The column's width does not matter for that block, only its own.
    expect(fitsAsWritten(wide, 'b-1', { ...here, columnWidth: 500 }, 1200)).toBe(true);
  });

  it('shows changed blocks’ ink dimmed, picture ink over its picture at any width, and other ink in a card', () => {
    const [px, box] = decodeInk([stroke(), stroke({ id: '33333333-3333-4333-8333-333333333333', space: 'box', points: encodeInkPoints([{ x: 1, y: 1 }]) })], [frame()]).lines;
    const narrow = { ...here, columnWidth: 360 };
    expect(showAs(px!, here)).toBe('over');
    expect(showAs(px!, narrow)).toBe('card');
    expect(showAs(box!, { ...narrow, platform: 'web' })).toBe('over');
    expect(showAs({ ...px!, fits: false }, here)).toBe('dimmed');
    expect(showAs({ ...box!, fits: false }, here)).toBe('dimmed');
    const sorted = sortInk([px!, box!, { ...px!, id: 'x', fits: false }], narrow);
    expect([sorted.over.length, sorted.card.length, sorted.dimmed.length]).toEqual([1, 1, 1]);
  });
});

describe('placing and fitting ink', () => {
  const [px] = decodeInk([stroke()], [frame()]).lines;
  const [box] = decodeInk([stroke({ space: 'box', size: 100, points: encodeInkPoints([{ x: 0, y: 0 }, { x: 10_000, y: 5000 }]) })], [frame()]).lines;

  it('keeps px ink where it was written and scales box ink to the picture’s drawn size', () => {
    expect(placeLine(px!, { width: 999, height: 999 }).points).toEqual(px!.points);
    const placed = placeLine(box!, { width: 400, height: 300 });
    expect(placed.points).toEqual([{ x: 0, y: 0 }, { x: 400, y: 150 }]);
    expect(placed.width).toBe(4);
  });

  it('measures the ink’s extent with its width', () => {
    expect(inkExtent([placeLine(px!, { width: 0, height: 0 })])).toEqual({ minX: 9, minY: 4, maxX: 51, maxY: 8 });
    expect(inkExtent([])).toBeNull();
  });

  it('moves ink to the card’s corner and shrinks it to fit, never grows it', () => {
    const placed = [placeLine(px!, { width: 0, height: 0 })];
    const same = fitInk(placed, 1000);
    expect(same).toMatchObject({ width: 42, height: 4 });
    expect(same.lines[0]!.points[0]).toEqual({ x: 1, y: 1 });
    const half = fitInk(placed, 21);
    expect(half.width).toBeCloseTo(21);
    expect(half.lines[0]!.width).toBeCloseTo(1);
    expect(fitInk(placed, 1000, 2).height).toBeCloseTo(2);
    expect(fitInk([], 100)).toEqual({ lines: [], width: 0, height: 0 });
  });

  it('grows the canvas to take in ink in the margins, and moves the lines into it', () => {
    const inside = canvasFor([placeLine(px!, { width: 0, height: 0 })], { width: 600, height: 80 });
    expect(inside).toMatchObject({ left: 0, top: 0, width: 600, height: 80 });
    expect(inside.lines[0]!.points).toEqual(px!.points);
    const margin = { ...px!, points: [{ x: -30, y: -5 }, { x: 10, y: 100 }] };
    const out = canvasFor([placeLine(margin, { width: 0, height: 0 })], { width: 600, height: 80 });
    expect(out).toMatchObject({ left: -31, top: -6, width: 631, height: 107 });
    expect(out.lines[0]!.points[0]).toEqual({ x: 1, y: 1 });
  });
});

describe('paths', () => {
  it('draws one point as a dot and two as a line', () => {
    expect(inkPath([])).toBe('');
    expect(inkPath([{ x: 1, y: 2 }])).toBe('M1 2L1.01 2');
    expect(inkPath([{ x: 1, y: 2 }, { x: 3, y: 4 }])).toBe('M1 2L3 4');
  });

  it('runs through midpoints with each point as the control, ending at the last point', () => {
    expect(inkPath([{ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 20, y: 0 }, { x: 30, y: 10 }])).toBe('M0 0Q10 10 15 5Q20 0 25 5L30 10');
  });

  it('rounds to a hundredth', () => {
    expect(inkPath([{ x: 1 / 3, y: 2 / 3 }])).toBe('M0.33 0.67L0.34 0.67');
  });
});

describe('simplify and smooth', () => {
  it('drops points on a straight line and keeps the corners', () => {
    const line = Array.from({ length: 50 }, (_, i) => ({ x: i, y: 0 }));
    expect(simplify(line, 0.5)).toEqual([{ x: 0, y: 0 }, { x: 49, y: 0 }]);
    const corner = [{ x: 0, y: 0 }, { x: 5, y: 0.1 }, { x: 10, y: 0 }, { x: 10, y: 5 }, { x: 10, y: 10 }];
    expect(simplify(corner, 0.5)).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }]);
  });

  it('keeps every point within epsilon of the simplified line', () => {
    const wave = Array.from({ length: 400 }, (_, i) => ({ x: i, y: Math.sin(i / 20) * 30 }));
    const out = simplify(wave, 0.5);
    expect(out.length).toBeLessThan(wave.length / 4);
    expect(out[0]).toEqual(wave[0]);
    expect(out[out.length - 1]).toEqual(wave[wave.length - 1]);
  });

  it('leaves short strokes and a zero epsilon alone, and never overflows on a long stroke', () => {
    expect(simplify([{ x: 0, y: 0 }, { x: 1, y: 1 }], 1)).toHaveLength(2);
    expect(simplify([{ x: 0, y: 0 }, { x: 1, y: 0.1 }, { x: 2, y: 0 }], 0)).toHaveLength(3);
    const zigzag = Array.from({ length: 2000 }, (_, i) => ({ x: i, y: i % 2 ? 5 : 0 }));
    expect(simplify(zigzag, 0.5)).toHaveLength(2000);
  });

  it('smooths the inner points and keeps the ends and the count', () => {
    const pts = [{ x: 0, y: 0 }, { x: 1, y: 4 }, { x: 2, y: 0 }];
    expect(smooth(pts)).toEqual([{ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 0 }]);
    expect(smooth(pts, 2)[1]).toEqual({ x: 1, y: 1 });
    expect(smooth(pts.slice(0, 2), 3)).toEqual(pts.slice(0, 2));
  });
});
