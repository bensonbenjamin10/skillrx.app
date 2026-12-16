import { NewInkStroke, decodeInkPoints, inkMarginBounds } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { BLOCKS, TABLET_HERE } from '../testInk';
import { strokeChange } from './commit';
import { ERASER_RADIUS, sweepHits, type OriginRect } from './hit';
import { marginHitLines, marginOf, marginRect, rowAt } from './margin';

let n = 0;
const newId = () => `77777777-7777-4777-8777-${String(++n).padStart(12, '0')}`;
const r = (block: string, x: number, y: number, width: number, height: number): OriginRect => ({ block, x, y, width, height, own: false, space: 'px' });
/** A tablet on its side: the 600 column from x 545, with 545 of margin either side (the seam's `marginLeft`). */
const HERE = { ...TABLET_HERE, columnWidth: 600 };
const ROWS = [r('h-1', 545, 0, 600, 54), r('b-a', 545, 54, 600, 140), r('b-b', 545, 194, 600, 140), r('b-table', 545, 334, 600, 200)];
/** Ink origins: the blocks' drawn views (the space under each is not theirs), and a wide table running into both margins. */
const RECTS = [r('h-1', 545, 0, 600, 40), r('b-a', 545, 54, 600, 126), r('b-b', 545, 194, 600, 126), r('b-table', 465, 334, 760, 186)];
const writing = { topic: 'fuo', version: 2, blocks: BLOCKS, here: HERE, device: 'tablet' as const, newId, rowsNear: async () => ROWS };

describe('writing in the margin on a tablet (R1-174)', () => {
  it('a stroke starting outside the column beside a block is a margin note on that block; in a gap, the block above', () => {
    expect(marginOf({ x: 1200, y: 100 }, RECTS, ROWS)).toMatchObject({ block: 'b-a', side: 'right' });
    expect(marginOf({ x: 300, y: 186 }, RECTS, ROWS)).toMatchObject({ block: 'b-a', side: 'left' });
    expect(marginOf({ x: 300, y: 2000 }, RECTS, ROWS)).toMatchObject({ block: 'b-table', side: 'left' });
    expect(rowAt(-30, ROWS)?.block).toBe('h-1');
  });

  it('a stroke starting in the column, or on a wide table past it, stays column ink', () => {
    expect(marginOf({ x: 700, y: 100 }, RECTS, ROWS)).toBeNull();
    expect(marginOf({ x: 500, y: 400 }, RECTS, ROWS)).toBeNull();
    expect(marginOf({ x: 1200, y: 100 }, RECTS, [])).toBeNull();
  });

  it('measures x from the column edge of its side and y from the block’s top, within the contract’s margin bounds', async () => {
    const c = await strokeChange({ tool: 'pen', colour: 'blue', points: [{ x: 1190, y: 74 }, { x: 1400, y: 100 }] }, async () => RECTS, writing);
    const s = c!.body.add![0]!;
    expect(NewInkStroke.safeParse(s).success).toBe(true);
    expect(s).toMatchObject({ block: 'b-a', side: 'right', space: 'px' });
    const read = decodeInkPoints(s.points, inkMarginBounds('right', 600));
    expect(read.ok && read.points[0]).toEqual({ x: 450, y: 200 });
    expect(c!.lines[0]).toMatchObject({ side: 'right', block: 'b-a' });
    // No drawn width is listed for its block: a margin note is never judged by it.
    expect(c!.body.frame).toMatchObject({ width: 600, device: 'tablet' });
    expect(c!.body.frame!.blockWidths).toBeUndefined();
    expect(marginRect({ block: 'b-a', side: 'left', row: ROWS[1]! })).toMatchObject({ x: 545, y: 54, space: 'px' });
  });

  it('a phone has no margin: a stroke beside the column is column ink, as before', async () => {
    const c = await strokeChange({ tool: 'pen', colour: 'red', points: [{ x: 1190, y: 74 }, { x: 1200, y: 80 }] }, async () => RECTS, { ...writing, device: 'phone' });
    expect(c!.body.add![0]!.side).toBeUndefined();
  });

  it('the eraser meets a margin note standing beside its row', async () => {
    const c = await strokeChange({ tool: 'pen', colour: 'blue', points: [{ x: 1190, y: 74 }, { x: 1400, y: 100 }] }, async () => RECTS, writing);
    const lines = marginHitLines(new Map([['b-a', c!.lines]]), ROWS);
    expect(sweepHits({ x: 1300, y: 60 }, { x: 1300, y: 120 }, lines, ERASER_RADIUS)).toEqual([c!.lines[0]!.id]);
    expect(sweepHits({ x: 700, y: 60 }, { x: 700, y: 120 }, lines, ERASER_RADIUS)).toEqual([]);
  });
});
