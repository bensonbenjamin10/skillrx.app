import { decodeInkPoints, inkBounds, INK_POINTS_MAX, type InkPoint } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decodeInk } from '../engine';
import { BLOCKS, TABLET_HERE } from '../testInk';
import { strokeChange } from './commit';
import { penFrame } from './frame';
import type { OriginRect } from './hit';
import { buildStrokes, sizeIn, splitPoints, toSpace, toUnits } from './stroke';

const text: OriginRect = { block: 'b-a', x: 20, y: 300, width: 680, height: 120, own: false, space: 'px' };
const photo: OriginRect = { block: 'b-photo', x: 20, y: 600, width: 400, height: 300, own: false, space: 'box' };
let n = 0;
const id = () => `33333333-3333-4333-8333-${String(++n).padStart(12, '0')}`;

describe('a stroke as it is sent', () => {
  it('is measured from its block’s origin: px for words, shares of the frame for a picture', () => {
    expect(toSpace([{ x: 120, y: 350 }], text)).toEqual([{ x: 100, y: 50 }]);
    expect(toSpace([{ x: 220, y: 750 }], photo)).toEqual([{ x: 0.5, y: 0.5 }]);
  });

  it('is cut into pieces of at most 2,000 points that join up', () => {
    const pts = Array.from({ length: 4500 }, (_, i) => ({ x: i, y: 0 }));
    const parts = splitPoints(pts);
    expect(parts.every((p) => p.length <= INK_POINTS_MAX)).toBe(true);
    for (let i = 1; i < parts.length; i++) expect(parts[i]![0]).toEqual(parts[i - 1]![parts[i - 1]!.length - 1]);
    expect(parts[parts.length - 1]![parts[parts.length - 1]!.length - 1]).toEqual({ x: 4499, y: 0 });
  });

  it('is kept inside the contract’s bounds, in whole units, with no repeats', () => {
    const b = inkBounds('px', 680);
    expect(toUnits([{ x: -9999, y: 0 }, { x: -9999, y: 0 }, { x: 0.04, y: 99_999 }], 'px', 680)).toEqual([{ x: b.minX, y: 0 }, { x: 0, y: b.maxY }]);
    expect(toUnits([{ x: 2, y: -1 }], 'box', 680)).toEqual([{ x: 10_500, y: -500 }]);
  });

  it('carries its width in the space’s units', () => {
    expect(sizeIn('px', 2.5, text)).toBe(25);
    expect(sizeIn('box', 18, photo)).toBe(450);
  });

  it('decodes back to what the reader draws, within the bounds', () => {
    const wave: InkPoint[] = Array.from({ length: 200 }, (_, i) => ({ x: 30 + i, y: 340 + Math.sin(i / 10) * 6 }));
    const [built] = buildStrokes({ tool: 'pen', colour: 'blue', points: wave }, text, 680, id);
    expect(built!.stroke).toMatchObject({ block: 'b-a', tool: 'pen', colour: 'blue', space: 'px', size: 25 });
    const read = decodeInkPoints(built!.stroke.points, inkBounds('px', 680));
    expect(read.ok && read.points.map((p) => ({ x: p.x / 10, y: p.y / 10 }))).toEqual(built!.points);
    // Simplified: far fewer points than the pen sent, the ends where she put the pen down and lifted it.
    expect(built!.points.length).toBeLessThan(80);
    expect(built!.points[0]).toEqual({ x: 10, y: 40 });
  });
});

describe('the frame', () => {
  it('is the column’s width, rounded, and the block’s own width only for a grid', () => {
    expect(penFrame({ ...TABLET_HERE, columnWidth: 680.4 }, 'tablet')).toEqual({ width: 680, textScale: 1, platform: 'android', layout: 1, device: 'tablet' });
    expect(penFrame(TABLET_HERE, 'tablet', { block: 'b-table', width: 900.6 })?.blockWidths).toEqual({ 'b-table': 901 });
  });

  it('is none on the web, or in a column the contract does not take', () => {
    expect(penFrame({ ...TABLET_HERE, platform: 'web' }, 'tablet')).toBeNull();
    expect(penFrame({ ...TABLET_HERE, columnWidth: 150 }, 'phone')).toBeNull();
  });
});

describe('a stroke on a wide table (M1)', () => {
  it('keeps its far columns: bounded by the table’s own width, as the server bounds it, and reads back the same', async () => {
    // A phone's 358 px column, a grid 900 px wide: the right columns are past twice the column's width.
    const grid: OriginRect = { block: 'b-table', x: 0, y: 400, width: 900, height: 200, own: true, space: 'px' };
    const wave: InkPoint[] = Array.from({ length: 300 }, (_, i) => ({ x: 620 + i, y: 480 + Math.sin(i / 8) * 10 }));
    const writing = { topic: 'fuo', version: 2, blocks: BLOCKS, here: { ...TABLET_HERE, columnWidth: 358 }, device: 'phone' as const, newId: id };
    const c = await strokeChange({ tool: 'pen', colour: 'red', points: wave }, async () => [grid], writing);
    expect(c!.body.frame).toMatchObject({ width: 358, blockWidths: { 'b-table': 900 } });
    const drawn = c!.lines[0]!.points;
    expect(Math.max(...drawn.map((p) => p.x))).toBeGreaterThan(900);
    // What the server would store reads back to the same points (part 1's decode, bounded the same way).
    const frame = { ...c!.body.frame!, id: 'f' };
    const s = c!.body.add![0]!;
    const { lines, skipped } = decodeInk([{ ...s, section: 'h-2', after: 'h-2', frame: 'f', version: 2, fits: true, at: '2026-12-15T10:00:00.000Z' }], [frame]);
    expect(skipped).toBe(0);
    expect(lines[0]!.points).toEqual(drawn);
  });

  it('a column-bound block is still bounded by the column', () => {
    const b = inkBounds('px', 358);
    expect(toUnits([{ x: 900, y: 0 }], 'px', 358)).toEqual([{ x: b.maxX, y: 0 }]);
    expect(toUnits([{ x: 900, y: 0 }], 'px', 900)).toEqual([{ x: 9000, y: 0 }]);
  });
});
