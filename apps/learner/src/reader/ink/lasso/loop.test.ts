import { describe, expect, it } from 'vitest';
import { boundsOf, caughtStrokes, insideLoop, isLoop, isTap, shareInside } from './loop';

/** A loop drawn round x 100..300, y 100..200, as a pen draws it: not closed, a little wobbly. */
const LOOP = [
  { x: 100, y: 100 },
  { x: 200, y: 96 },
  { x: 300, y: 104 },
  { x: 304, y: 200 },
  { x: 200, y: 204 },
  { x: 98, y: 196 },
];
const line = (id: string, x0: number, x1: number, y: number) => ({ id, width: 2, points: Array.from({ length: 11 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / 10, y })) });

describe('the lasso loop', () => {
  it('knows inside from outside, closing itself', () => {
    expect(insideLoop({ x: 200, y: 150 }, LOOP)).toBe(true);
    expect(insideLoop({ x: 50, y: 150 }, LOOP)).toBe(false);
    expect(insideLoop({ x: 200, y: 250 }, LOOP)).toBe(false);
  });

  it('catches strokes mostly inside, not those half out', () => {
    const lines = [line('in', 120, 280, 150), line('half', 200, 400, 150), line('most', 150, 340, 160), line('out', 400, 500, 150)];
    expect(caughtStrokes(LOOP, lines)).toEqual(['in', 'most']);
    expect(shareInside(line('half', 200, 400, 150).points, LOOP)).toBeLessThan(0.6);
  });

  it('a tap or a flat line catches nothing', () => {
    expect(isLoop([{ x: 1, y: 1 }])).toBe(false);
    expect(isLoop([{ x: 0, y: 0 }, { x: 100, y: 1 }, { x: 200, y: 0 }])).toBe(false);
    expect(caughtStrokes([{ x: 150, y: 150 }, { x: 151, y: 151 }, { x: 150, y: 152 }], [line('in', 149, 152, 151)])).toEqual([]);
  });

  it('has bounds', () => {
    expect(boundsOf(LOOP)).toEqual({ x: 98, y: 96, width: 206, height: 108 });
    expect(boundsOf([])).toBeNull();
  });
});

describe('a finger tap lets go of the loop, a scroll does not (review L6)', () => {
  it('is a tap only near one spot and quickly', () => {
    expect(isTap({ x: 10, y: 10, t: 0 }, { x: 14, y: 13, t: 120 })).toBe(true);
    expect(isTap({ x: 10, y: 10, t: 0 }, { x: 10, y: 80, t: 120 })).toBe(false);
    expect(isTap({ x: 10, y: 10, t: 0 }, { x: 11, y: 10, t: 900 })).toBe(false);
  });
});
