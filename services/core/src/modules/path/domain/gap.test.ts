import { describe, expect, it } from 'vitest';
import { gapOf, type Followed } from './gap';
import { schedule } from './planner';

describe('the gap, day by day', () => {
  const topic = (noteMinutes: number, readDay: number | null, liveDay = -1): Followed => ({ noteMinutes, liveDay, readDay });
  const flat = (x: Followed): number => x.noteMinutes;

  it('a day asks the daily time from what was unread that morning, and what was read that day comes off', () => {
    // 30 minutes a day, five notes, nothing read: day 0 asks 12 + 14, day 1 asks 14 + 13, day 2 asks the last 14.
    const none = [12, 14, 14, 13, 14].map((m) => topic(m, null));
    expect(gapOf(none, 3, 30, flat)).toMatchObject({ gap: 67, behindAt: [2, 4, 5] });
    // The gap never exceeds what was there to read.
    expect(gapOf(none, 9, 30, flat).gap).toBe(67);
    // Read as asked: no gap on any day.
    expect(gapOf([topic(12, 0), topic(14, 0), topic(14, 1), topic(13, 1), topic(14, 2)], 3, 30, flat)).toMatchObject({ gap: 0, behindAt: [0, 0, 0] });
  });

  it('reading one note takes one note off the gap, wherever it sits in the order and however new it is (review 2 H1)', () => {
    // Ten days of nothing, then on day 10 the doctor reads a note published that morning.
    const old = Array.from({ length: 30 }, () => topic(15, null));
    const before = gapOf(old, 10, 15, flat);
    expect(before.behindAt[9]).toBe(10);
    const after = gapOf([topic(15, 10, 10), ...old], 11, 15, flat);
    expect(after.behindAt).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10]); // day 10 asked a note and one was read
  });

  it('reading ahead is banked, a whole day for a day; then the days ask again', () => {
    // Twelve 15-minute notes at 30 a day; ten read on day 0 (five days of reading), then nothing.
    const ten = Array.from({ length: 12 }, (_, n) => topic(15, n < 10 ? 0 : null));
    expect(gapOf(ten, 5, 30, flat)).toMatchObject({ gap: 0, behindAt: [0, 0, 0, 0, 0] });
    expect(gapOf(ten, 6, 30, flat)).toMatchObject({ gap: 30, behindAt: [0, 0, 0, 0, 0, 2] });
    // Everything read early leaves nothing banked against a note published much later.
    const all = [...Array.from({ length: 4 }, () => topic(15, 0)), topic(15, null, 9)];
    expect(gapOf(all, 11, 30, flat).behindAt.slice(8)).toEqual([0, 0, 1]);
  });

  it('a note published on a day is not asked that day when the doctor may not have seen it; from the next day it is', () => {
    // The first in order is published on day 1. A day asks the lesser of the two plans, with the new note and without.
    const mixed = [topic(14, null, 1), topic(10, null), topic(5, null)];
    expect(gapOf(mixed, 1, 15, flat).gap).toBe(15); // day 0: 10 + 5
    expect(gapOf(mixed, 2, 15, flat).gap).toBe(15); // day 1: without the new note nothing more was left to ask
    expect(gapOf(mixed, 3, 15, flat)).toMatchObject({ gap: 29, behindAt: [2, 1, 3] }); // day 2: the new note is asked
    // Nothing to read until a note is published: the days between ask nothing.
    expect(gapOf([topic(14, 0), topic(14, null, 9)], 9, 15, flat)).toMatchObject({ gap: 0, behindAt: [0, 0, 0, 0, 0, 0, 0, 0, 0] });
  });

  it('a note longer than the daily time is in hand for the days it takes, and owed in full after them', () => {
    // 45 minutes at 30 a day is two days. Finished on the second: no gap on either day.
    expect(gapOf([topic(45, 1), topic(10, null)], 2, 30, flat)).toMatchObject({ gap: 0, behindAt: [0, 0] });
    // Finished on the first: a day banked.
    expect(gapOf([topic(45, 0), topic(10, null)], 1, 30, flat).gap).toBe(-30);
    // Unread: nothing after its first day (it may be half read), all of it after its second, then the next note.
    const unread = [topic(45, null), topic(10, null)];
    expect(gapOf(unread, 1, 30, flat)).toMatchObject({ gap: 0, behindAt: [0] });
    expect(gapOf(unread, 3, 30, flat)).toMatchObject({ gap: 70, behindAt: [0, 1, 2] });
    // A new note that takes its place part-way does not make a gap of the half-read one (the planner cannot see halves).
    const displaced = gapOf([topic(19, 2, 1), topic(17, 3)], 4, 15, flat);
    expect(displaced.behindAt).toEqual([0, 0, 0, 0]);
    expect(displaced.gap).toBeLessThanOrEqual(0);
  });

  it('with nothing read, counts what a plan laid on the first day would have finished, long notes and all', () => {
    const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
    for (let seed = 1; seed <= 100; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const minutes = Array.from({ length: 5 + Math.floor(r() * 30) }, () => 4 + Math.floor(r() * (seed % 3 ? 14 : 70)));
      const laid = schedule(minutes, daily);
      // The day each note ends on: one longer than the daily time ends on the last of the days it takes.
      const ends = minutes.map((m, n) => laid.days[n]! + Math.max(1, Math.ceil(m / daily)) - 1);
      const { behindAt } = gapOf(minutes.map((m) => topic(m, null)), laid.passDays + 2, daily, flat);
      expect(behindAt, `book ${seed}`).toEqual(behindAt.map((_, d) => ends.filter((end) => end <= d).length));
    }
  });
});
