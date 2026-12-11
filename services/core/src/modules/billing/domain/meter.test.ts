import { describe, expect, it } from 'vitest';
import { clampBeat, crossedLimit, mayRecordAt, stateOf, stopIndex } from './meter';

const t = (s: number) => new Date(Date.UTC(2026, 11, 11, 10, 0, s));

describe('clamping a beat', () => {
  it('counts at most 60 s, and at most the real time since the cursor', () => {
    expect(clampBeat(30, null, t(100)).counted).toBe(30);
    expect(clampBeat(60, t(90), t(100))).toEqual({ counted: 10, cursor: t(100) });
    expect(clampBeat(60, t(0), t(500)).counted).toBe(60); // idle for minutes: a minute at most
  });

  it('carries fractions, so a 30 s reader counts 30 s a beat over time and a fast client gains nothing', () => {
    let cursor: Date | null = null;
    let total = 0;
    for (let i = 1; i <= 20; i++) {
      const now = new Date(t(0).getTime() + i * 29_800 + 300); // beats land a little early or late
      const c = clampBeat(30, cursor, now);
      total += c.counted;
      cursor = c.cursor;
    }
    expect(total).toBeLessThanOrEqual(Math.ceil((20 * 29_800 + 300) / 1000) + 60);
    expect(total).toBeGreaterThanOrEqual(20 * 29);
    // Ten beats in the same second count at most what the clock allows.
    let fast: Date | null = t(50);
    let sum = 0;
    for (let i = 0; i < 10; i++) {
      const c = clampBeat(60, fast, t(60));
      sum += c.counted;
      fast = c.cursor;
    }
    expect(sum).toBe(10);
  });

  it('never counts a negative amount, even if the cursor is ahead', () => {
    expect(clampBeat(30, t(200), t(100)).counted).toBe(0);
  });
});

describe('meter state', () => {
  const allowance = 15 * 60;
  it('free → lastFive at 5 minutes left → limit at none', () => {
    expect(stateOf({ allowanceSeconds: allowance, usedSeconds: 0 }, 5)).toBe('free');
    expect(stateOf({ allowanceSeconds: allowance, usedSeconds: 599 }, 5)).toBe('free');
    expect(stateOf({ allowanceSeconds: allowance, usedSeconds: 600 }, 5)).toBe('lastFive');
    expect(stateOf({ allowanceSeconds: allowance, usedSeconds: 899 }, 5)).toBe('lastFive');
    expect(stateOf({ allowanceSeconds: allowance, usedSeconds: 900 }, 5)).toBe('limit');
    expect(stateOf({ allowanceSeconds: 0, usedSeconds: 0 }, 5)).toBe('limit');
  });
  it('the beat that uses the last second is the one that crosses', () => {
    expect(crossedLimit({ allowanceSeconds: 900, usedSeconds: 880 }, { allowanceSeconds: 900, usedSeconds: 900 })).toBe(true);
    expect(crossedLimit({ allowanceSeconds: 900, usedSeconds: 900 }, { allowanceSeconds: 900, usedSeconds: 900 })).toBe(false);
  });
});

describe('the block boundary', () => {
  it('at the limit, records only up to the later of the stop block and the place already reached', () => {
    expect(mayRecordAt(4, 4, null)).toBe(true);
    expect(mayRecordAt(5, 4, null)).toBe(false);
    expect(mayRecordAt(7, 4, 7)).toBe(true); // already read there: never taken away
    expect(mayRecordAt(2, 4, null)).toBe(true); // going back is fine
    expect(mayRecordAt(0, null, null)).toBe(false); // a topic opened after the limit: nothing new
  });

  it('the stop is never more than one block past the furthest reached', () => {
    expect(stopIndex(3, 5)).toBe(3);
    expect(stopIndex(40, 5)).toBe(6);
    expect(stopIndex(40, -1)).toBe(0);
  });
});
