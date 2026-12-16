import { describe, expect, it } from 'vitest';
import { blockAt, segmentsApart, sweepHits, type OriginRect } from './hit';

const rect = (block: string, y: number, over: Partial<OriginRect> = {}): OriginRect => ({ block, x: 0, y, width: 600, height: 100, own: false, space: 'px', ...over });
const rects = [rect('b-a', 0), rect('b-b', 120), rect('b-photo', 240, { x: 100, width: 300, height: 200, space: 'box' }), rect('b-pic-row', 240, { height: 200 })];

describe('the block a stroke belongs to', () => {
  it('is the one under its first point, the smallest where two hold it', () => {
    expect(blockAt({ x: 50, y: 50 }, rects)?.block).toBe('b-a');
    expect(blockAt({ x: 200, y: 300 }, rects)?.block).toBe('b-photo');
  });

  it('is the nearest text block from a margin or a gap, never a picture', () => {
    expect(blockAt({ x: 50, y: 112 }, rects)?.block).toBe('b-b');
    expect(blockAt({ x: -30, y: 60 }, rects)?.block).toBe('b-a');
    expect(blockAt({ x: 200, y: 460 }, [rects[2]!])).toBeNull();
  });
});

describe('the eraser', () => {
  const lines = [
    { id: 'ring', width: 2.5, points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] },
    { id: 'wave', width: 2.5, points: [{ x: 0, y: 50 }, { x: 100, y: 50 }] },
    { id: 'dot', width: 2.5, points: [{ x: 300, y: 300 }] },
  ];

  it('takes whole strokes it passes over or crosses', () => {
    expect(sweepHits({ x: 50, y: -40 }, { x: 50, y: 70 }, lines, 12)).toEqual(['ring', 'wave']);
    expect(sweepHits({ x: 295, y: 295 }, { x: 295, y: 295 }, lines, 12)).toEqual(['dot']);
  });

  it('leaves strokes beyond its reach', () => {
    expect(sweepHits({ x: 50, y: 20 }, { x: 60, y: 25 }, lines, 12)).toEqual([]);
    expect(segmentsApart({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 5 }, { x: 10, y: 5 })).toBe(5);
  });
});
