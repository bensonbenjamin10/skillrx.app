import { describe, expect, it } from 'vitest';
import { countCharge, crossedLimit, LISTEN_STOP, mayRecordAt, mayRecordAtListen, sectionEnds, SESSION_GAP_SECONDS, stateOf, stopIndex, stopIndexListen, warnIn } from './meter';

const t = (s: number) => new Date(Date.UTC(2026, 11, 11, 10, 0, s));

/** A day that started long ago, so L3 plays no part unless a test says so. */
const DAY = t(-3600);
const charge = (claimed: number | null, cursor: Date | null, now: Date, dayStart = DAY) => countCharge(claimed, cursor, dayStart, now);

describe('counting a charge within a session (as R1-08)', () => {
  it('counts at most 60 s, and at most the real time since the cursor', () => {
    expect(charge(60, t(90), t(100))).toEqual({ counted: 10, cursor: t(100) });
    expect(charge(60, t(0), t(100)).counted).toBe(60); // a pause of 100 s inside a session: a minute at most
    expect(charge(null, t(70), t(100))).toEqual({ counted: 30, cursor: t(100) });
    expect(charge(null, t(0), t(100))).toEqual({ counted: 60, cursor: t(100) });
  });

  it('carries fractions, so a 30 s reader counts 30 s a beat over time and a fast client gains nothing', () => {
    let cursor: Date | null = t(0);
    let total = 0;
    for (let i = 1; i <= 20; i++) {
      const now = new Date(t(0).getTime() + i * 29_800 + 300); // beats land a little early or late
      const c = charge(30, cursor, now);
      total += c.counted;
      cursor = c.cursor;
    }
    expect(total).toBeLessThanOrEqual(Math.ceil((20 * 29_800 + 300) / 1000));
    expect(total).toBeGreaterThanOrEqual(20 * 29);
    // Ten beats in the same second count at most what the clock allows.
    let fast: Date | null = t(50);
    let sum = 0;
    for (let i = 0; i < 10; i++) {
      const c = charge(60, fast, t(60));
      sum += c.counted;
      fast = c.cursor;
    }
    expect(sum).toBe(10);
  });

  it('a beat claiming less than the time since the cursor leaves the rest for the next save (H1 holds against tiny beats)', () => {
    const beat = charge(1, t(0), t(30));
    expect(beat).toEqual({ counted: 1, cursor: t(1) });
    expect(charge(null, beat.cursor, t(30))).toEqual({ counted: 29, cursor: t(30) });
  });

  it('never counts a negative amount and never moves the cursor back, even if the cursor is ahead', () => {
    expect(charge(30, t(200), t(100))).toEqual({ counted: 0, cursor: t(200) });
    expect(charge(null, t(200), t(100))).toEqual({ counted: 0, cursor: t(200) });
  });
});

describe('counting a charge at a session start (R1-181)', () => {
  const gap = SESSION_GAP_SECONDS;

  it('the session gap is two minutes: a cursor exactly the gap ago is still the session, a second more is not', () => {
    expect(gap).toBe(120);
    expect(charge(null, t(0), t(gap)).counted).toBe(60);
    expect(charge(null, t(0), t(gap + 1))).toEqual({ counted: 0, cursor: t(gap + 1) });
  });

  it('a save first counts nothing and marks the start; the session then counts from there', () => {
    const save = charge(null, t(0), t(1000));
    expect(save).toEqual({ counted: 0, cursor: t(1000) });
    expect(charge(null, save.cursor, t(1005))).toEqual({ counted: 5, cursor: t(1005) });
    expect(charge(30, save.cursor, t(1030))).toEqual({ counted: 30, cursor: t(1030) });
  });

  it('a beat first counts only its own claim back from now, and leaves nothing for a save right after it', () => {
    const beat = charge(3, t(0), t(1000));
    expect(beat).toEqual({ counted: 3, cursor: t(1000) });
    expect(charge(null, beat.cursor, t(1001))).toEqual({ counted: 1, cursor: t(1001) });
    expect(charge(90, t(0), t(1000)).counted).toBe(60); // a claim never counts more than a beat's worth
  });

  it('the day’s first charge: a save counts nothing, a beat its claim, never before the day’s start (L3)', () => {
    expect(charge(null, null, t(1000), t(0))).toEqual({ counted: 0, cursor: t(1000) });
    expect(charge(30, null, t(1000), t(0))).toEqual({ counted: 30, cursor: t(1000) });
    expect(charge(60, null, t(20), t(0))).toEqual({ counted: 20, cursor: t(20) }); // 20 s into the day
    expect(charge(60, t(-30), t(20), t(0))).toEqual({ counted: 20, cursor: t(20) }); // yesterday's cursor is not today's
  });

  it('a pause of five minutes is not charged: the first save after it counts nothing, the next beat its claim', () => {
    const before = charge(30, t(0), t(30)); // listening
    expect(before).toEqual({ counted: 30, cursor: t(30) });
    const save = charge(null, before.cursor, t(330)); // resumed after a five-minute pause: the next block's place save
    expect(save).toEqual({ counted: 0, cursor: t(330) });
    expect(charge(30, save.cursor, t(360))).toEqual({ counted: 30, cursor: t(360) });
  });

  it('two devices at a session start never count more than the clock', () => {
    const a = charge(30, t(0), t(1000)); // device A: 30 s
    const b = charge(30, a.cursor, t(1002)); // device B two seconds later: 2 s
    const s = charge(null, b.cursor, t(1002)); // a save at the same instant: nothing
    expect([a.counted, b.counted, s.counted]).toEqual([30, 2, 0]);
  });

  it('bypass bound: a client that never beats and spaces its saves past the gap counts nothing; any closer save counts', () => {
    let cursor: Date | null = null;
    let total = 0;
    for (let i = 1; i <= 6; i++) {
      const c = charge(null, cursor, t(i * (gap + 1)), t(0));
      total += c.counted;
      cursor = c.cursor;
    }
    expect(total).toBe(0); // one free save per two minutes at most, documented in billing.md
    expect(charge(null, cursor, new Date(cursor!.getTime() + gap * 1000)).counted).toBe(60);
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
