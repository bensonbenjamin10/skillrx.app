import { describe, expect, it } from 'vitest';
import { clampView, FIT, fitBox, percent, pointOnScreen, stepIn, stepOut, zoomAt } from './zoomMath';

const area = { width: 390, height: 584 };
const fit = fitBox({ width: 1920, height: 1190 }, area);

describe('zoom geometry', () => {
  it('fits the whole picture, keeping its shape', () => {
    expect(fit.width).toBe(390);
    expect(Math.round(fit.height)).toBe(242);
    expect(fitBox({ width: 0, height: 10 }, area)).toEqual({ width: 0, height: 0 });
  });

  it('keeps the scale between fit and 400% and never pans a gap open at an edge', () => {
    expect(clampView({ scale: 9, x: 0, y: 0 }, fit, area).scale).toBe(4);
    expect(clampView({ scale: 0.2, x: 50, y: 50 }, fit, area)).toEqual(FIT);
    const v = clampView({ scale: 2, x: 1000, y: 1000 }, fit, area);
    expect(v.x).toBe(195);
    expect(v.y).toBe(0);
  });

  it('zooms around the point under the fingers or the pointer', () => {
    const focal = { x: 100, y: 0 };
    const before = pointOnScreen({ x: 0.75, y: 0.5 }, FIT, fit, area);
    const v = zoomAt(FIT, 2, { x: before.x - area.width / 2, y: before.y - area.height / 2 }, fit, area);
    const after = pointOnScreen({ x: 0.75, y: 0.5 }, v, fit, area);
    expect(after.x).toBeCloseTo(before.x);
    expect(zoomAt(FIT, 2, focal, fit, area).scale).toBe(2);
  });

  it('steps + and − through 100, 150, 200, 300 and 400%', () => {
    expect([stepIn(1), stepIn(1.5), stepIn(2), stepIn(3), stepIn(4)]).toEqual([1.5, 2, 3, 4, 4]);
    expect([stepOut(4), stepOut(2.4), stepOut(1.5), stepOut(1)]).toEqual([3, 2, 1, 1]);
    expect(percent(1.5)).toBe('150%');
  });
});
