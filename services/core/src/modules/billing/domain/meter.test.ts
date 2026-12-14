import { describe, expect, it } from 'vitest';
import { clampBeat, crossedLimit, LISTEN_STOP, mayRecordAt, mayRecordAtListen, sectionEnds, stateOf, stopIndex, stopIndexListen, warnIn } from './meter';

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

describe('where listening stops (R1-25 P4, server plan v2 M4)', () => {
  // Nine blocks in three sections: [0 1 2] [3 4 5 6] [7 8] (0, 3 and 7 are the level-1 headings).
  const blocks = ['h1', 'a', 'b', 'h2', 'c', 'd', 'e', 'h3', 'f'];
  const ends = sectionEnds(blocks, ['h1', 'h2', 'h3']);

  it('knows each block’s section end; blocks before the first heading are a section of their own', () => {
    expect(ends).toEqual([2, 2, 2, 6, 6, 6, 6, 8, 8]);
    expect(sectionEnds(['x', 'y', 'h', 'z'], ['h'])).toEqual([1, 1, 3, 3]);
    expect(sectionEnds(['x', 'y'], [])).toEqual([1, 1]);
  });

  it('the block rule is the reading rule; the section rule runs to the end of the capped block’s section', () => {
    expect(LISTEN_STOP).toBe('block');
    expect(stopIndexListen('block', 4, 4, ends)).toBe(4);
    expect(stopIndexListen('section', 4, 4, ends)).toBe(6);
    // Reach still bounds which section: a far block is capped first, then its section's end.
    expect(stopIndexListen('section', 8, 1, ends)).toBe(2);
    expect(stopIndexListen('block', 8, 1, ends)).toBe(2);
    expect(stopIndexListen('section', 8, -1, ends)).toBe(2);
  });

  it('a listen save may finish the section of a stop that reading recorded; a reading save may not', () => {
    expect(mayRecordAtListen('section', 6, 4, null, ends)).toBe(true);
    expect(mayRecordAtListen('section', 7, 4, null, ends)).toBe(false);
    expect(mayRecordAtListen('block', 6, 4, null, ends)).toBe(false);
    expect(mayRecordAt(6, 4, null)).toBe(false);
    expect(mayRecordAtListen('section', 0, null, null, ends)).toBe(false);
  });

  it('the warning is due when the last minutes start', () => {
    expect(warnIn({ allowanceSeconds: 900, usedSeconds: 0 }, 5)).toBe(600);
    expect(warnIn({ allowanceSeconds: 900, usedSeconds: 700 }, 5)).toBe(0);
    expect(warnIn({ allowanceSeconds: 900, usedSeconds: 900 }, 5)).toBe(0);
  });

  /**
   * A listener at speed `speed` on blocks of `secs` seconds (at 1×): beats every 30 s by clock; reach moves with
   * listen-place saves by learning's reach clock (one block per 10 s). Returns the block playing when the beat that
   * uses up 900 s lands, and where each rule stops.
   */
  function listenTo(speed: number, secs: number[], sectionIds: string[]) {
    const ids = secs.map((_, i) => (sectionIds.includes(`s${i}`) ? `s${i}` : `b${i}`));
    const e = sectionEnds(ids, sectionIds);
    const playingAt = (t: number) => {
      let acc = 0;
      for (let i = 0; i < secs.length; i++) if ((acc += secs[i]! / speed) > t) return i;
      return secs.length - 1;
    };
    let reach = -1;
    for (let t = 30; ; t += 30) {
      for (let s = t - 20; s <= t; s += 10) reach = Math.min(playingAt(s), reach + 1); // a save every 10 s
      if (t >= 900) {
        const at = playingAt(t);
        return { at, reach, block: stopIndexListen('block', at, reach, e), section: stopIndexListen('section', at, reach, e), ends: e };
      }
    }
  }

  for (const speed of [1, 2]) {
    it(`at ${speed}× with blocks longer than the reach clock: block stops where it plays, section at its section’s end`, () => {
      const secs = Array.from({ length: 80 }, () => 40);
      const sections = Array.from({ length: 80 }, (_, i) => i).filter((i) => i % 8 === 0).map((i) => `s${i}`);
      const r = listenTo(speed, secs, sections);
      expect(r.block).toBe(r.at);
      expect(r.section).toBe(r.ends[r.at]);
      expect(r.section).toBeGreaterThanOrEqual(r.block);
    });

    it(`at ${speed}× with short blocks (reach lags): both rules are capped by reach, never past where it plays`, () => {
      const secs = Array.from({ length: 400 }, () => 6);
      const sections = Array.from({ length: 400 }, (_, i) => i).filter((i) => i % 10 === 0).map((i) => `s${i}`);
      const r = listenTo(speed, secs, sections);
      expect(r.block).toBeLessThanOrEqual(r.at);
      expect(r.block).toBeLessThanOrEqual(r.reach + 1);
      expect(r.section).toBe(r.ends[r.block]);
      if (speed === 2) expect(r.block).toBe(r.reach + 1); // 3 s blocks at 2×: the reach clock is the bound
    });
  }
});
