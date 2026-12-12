import { describe, expect, it } from 'vitest';
import { RateWindow } from './rate-window';

describe('RateWindow', () => {
  it('allows the limit in a window, refuses the next, and allows again once the oldest ages out', () => {
    const w = new RateWindow(3, 60_000);
    expect([0, 1, 2].map((t) => w.take('d', t))).toEqual([true, true, true]);
    expect(w.take('d', 3)).toBe(false);
    expect(w.take('other', 3)).toBe(true);
    expect(w.take('d', 60_001)).toBe(true);
  });
  it('forgets the stalest key past its size', () => {
    const w = new RateWindow(1, 60_000, 2);
    w.take('a', 0);
    w.take('b', 0);
    w.take('c', 0);
    expect(w.take('a', 1)).toBe(true);
  });
});
