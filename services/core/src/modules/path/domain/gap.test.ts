import { describe, expect, it } from 'vitest';
import { replay, type Replayed } from './gap';
import { schedule } from './planner';

type Topic = Replayed & { m: number };
/** A topic of `m` minutes: read on `readDay` (null: unread), published on `liveDay` (before the plan by default). */
const topic = (m: number, readDay: number | null = null, liveDay = -1): Topic => ({ m, liveDay, liveAt: null, readDay, readAt: null });
const flat = () => (t: Topic) => t.m;
const count = (topics: Topic[], days: number, daily: number) => replay(topics, days, daily, flat);

describe('behind, replayed day by day', () => {
  it('a day with nothing read adds the topics Today laid on it; reading them as asked adds nothing', () => {
    // 30 minutes a day, five notes, nothing read: day 0 lays 12 + 14, day 1 lays 14 + 13, day 2 the last 14.
    const none = [12, 14, 14, 13, 14].map((m) => topic(m));
    expect(count(none, 3, 30)).toEqual({ behindAt: [2, 4, 5], behind: 5 });
    // The count never exceeds the notes there to read.
    expect(count(none, 9, 30).behind).toBe(5);
    expect(count([topic(12, 0), topic(14, 0), topic(14, 1), topic(13, 1), topic(14, 2)], 3, 30)).toEqual({ behindAt: [0, 0, 0], behind: 0 });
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
      const { behindAt } = count(minutes.map((m) => topic(m)), laid.passDays + 2, daily);
      expect(behindAt, `book ${seed}`).toEqual(behindAt.map((_, d) => ends.filter((end) => end <= d).length));
    }
  });

  it('once behind, reading a day’s time keeps the count; less adds to it, more brings it down', () => {
    // 15-minute notes at 30 a day; four days of nothing, then the doctor reads on day 4.
    const book = (readOnDay4: number) => Array.from({ length: 40 }, (_, n) => topic(15, n < readOnDay4 ? 4 : null));
    expect(count(book(0), 4, 30).behind).toBe(8);
    expect(count(book(0), 5, 30).behind).toBe(10);
    expect(count(book(1), 5, 30).behind).toBe(9);
    expect(count(book(2), 5, 30).behind).toBe(8);
    expect(count(book(5), 5, 30).behind).toBe(5);
    // Today asks nothing until it is gone by: reading today's two changes nothing yet, a third comes off at once.
    expect(count(book(2), 4, 30).behind).toBe(8);
    expect(count(book(3), 4, 30).behind).toBe(7);
  });

  it('reading one note takes at most one topic off, wherever it sits in the order and however new it is (review 2 H1)', () => {
    // Ten days of nothing at one note a day, then on day 10 the doctor reads a note published that morning.
    const old = Array.from({ length: 30 }, () => topic(15));
    expect(count(old, 10, 15).behind).toBe(10);
    expect(count([topic(15, 10, 10), ...old], 10, 15).behind).toBe(10); // it was today's reading
    expect(count([topic(15, 10, 10), ...old], 11, 15).behindAt).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10]);
  });

  it('reading ahead is banked: a day’s time buys a day, and a topic buys a topic', () => {
    // A hundred 15-minute notes at 30 a day; ten read on day 0 (two were the day's), then nothing: four days bought.
    const ten = Array.from({ length: 100 }, (_, n) => topic(15, n < 10 ? 0 : null));
    expect(count(ten, 5, 30)).toEqual({ behindAt: [0, 0, 0, 0, 0], behind: 0 });
    expect(count(ten, 6, 30).behindAt).toEqual([0, 0, 0, 0, 0, 2]);
    // The same near the end of the book: ten of twelve read, two left.
    const most = Array.from({ length: 12 }, (_, n) => topic(15, n < 10 ? 0 : null));
    expect(count(most, 6, 30).behindAt).toEqual([0, 0, 0, 0, 0, 2]);
    // One topic more than the day's, then one fewer the next day: even.
    const even = [topic(14, 0), topic(14, 0), topic(14, 0), topic(14, 1), ...Array.from({ length: 6 }, () => topic(14))];
    expect(count(even, 2, 30).behindAt).toEqual([0, 0]);
    // A banked day goes by whether or not there is anything to read, so reading the whole book early leaves nothing
    // banked against a note published much later.
    const all = [...Array.from({ length: 4 }, () => topic(15, 0)), topic(15, null, 9)];
    expect(count(all, 11, 30).behindAt.slice(8)).toEqual([0, 0, 1]);
    // A long note finished in one day is the days it takes, banked: 20 minutes at 5 a day buys three days.
    const long = [topic(20, 0), topic(20), topic(20)];
    expect(count(long, 8, 5).behindAt).toEqual([0, 0, 0, 0, 0, 0, 0, 1]);
  });

  it('a note is asked from the day after it was published', () => {
    // The first in order is published on day 1. Day 1 lays what was there that morning; day 2 lays the new note too.
    const mixed = [topic(14, null, 1), topic(10), topic(5), topic(9)];
    expect(count(mixed, 3, 15).behindAt).toEqual([2, 3, 4]);
    // Nothing to read until a note is published: the days between ask nothing.
    expect(count([topic(14, 0), topic(14, null, 9)], 9, 15).behindAt).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('a day with reading is judged by what Today showed from the moment the doctor stopped (review 3 H1)', () => {
    // 30 minutes a day. The doctor reads a 10-minute note at 9:00; at noon a 25-minute note goes live ahead of the
    // 20-minute one they would have read next. Looking again, they see "done" (25 does not fit after 10): a done day.
    const at = (day: number, hour: number) => day * 24 + hour;
    const early: Topic = { m: 10, liveDay: -1, liveAt: null, readDay: 0, readAt: at(0, 9) };
    const noon: Topic = { m: 25, liveDay: 0, liveAt: at(0, 12), readDay: 1, readAt: at(1, 9) };
    const next: Topic = { m: 20, liveDay: -1, liveAt: null, readDay: 2, readAt: at(2, 9) };
    expect(count([noon, early, next], 3, 30)).toEqual({ behindAt: [0, 0, 0], behind: 0 });
    // Without the new note, stopping after 10 minutes leaves the 20-minute note undone that day.
    expect(count([early, next], 1, 30).behindAt).toEqual([1]);
    // A note published after the last read never adds to the day: here a short one that would have fitted.
    const short: Topic = { m: 5, liveDay: 0, liveAt: at(0, 12), readDay: null, readAt: null };
    const two: Topic = { m: 20, liveDay: -1, liveAt: null, readDay: 0, readAt: at(0, 10) };
    expect(count([short, early, two], 1, 30).behindAt).toEqual([0]);
  });

  it('a note longer than the daily time is asked once, on the last of the days it takes', () => {
    // 45 minutes at 30 a day is two days. Finished on the second: never behind. Finished on the first: nothing banked.
    expect(count([topic(45, 1), topic(10)], 2, 30).behindAt).toEqual([0, 0]);
    expect(count([topic(45, 0), topic(10)], 1, 30).behindAt).toEqual([0]);
    // Unread: nothing after its first day (it may be half read), one topic after its second, then the next note.
    expect(count([topic(45), topic(10)], 3, 30).behindAt).toEqual([0, 1, 2]);
    // A long note published part-way that takes its place does not make a gap of the half-read one.
    expect(count([topic(19, 2, 1), topic(17, 3)], 4, 15)).toEqual({ behindAt: [0, 0, 0, 0], behind: 0 });
  });

  it('a long note at the head of the plan never lowers a gap that is there; the count waits the days the note takes (review 3 H2, review 4 M1)', () => {
    // 15 minutes a day, nothing read. On day 3 a 50-minute note (four days) goes live at the head. A doctor who then
    // does what Today shows is on that note from the moment it is live, and the planner cannot tell them from this
    // one: the count stands still on day 3 and the next three, takes the note on the last of its days, and goes on.
    const book = [topic(50, null, 3), ...Array.from({ length: 20 }, () => topic(15))];
    expect(count(book, 10, 15).behindAt).toEqual([1, 2, 3, 3, 3, 3, 3, 4, 5, 6]);
  });

  it('a doctor already behind who does what Today shows through a long note stays where they were (review 4 M1)', () => {
    // 30 minutes a day, 10-minute notes; day 0 was missed, so three topics are owed. From day 1 the doctor does what
    // Today shows. On day 3 an 80-minute note (three days) goes live at 04:00 at the head; they read it on days 3, 4
    // and 5 and finish it on day 5. The count stays at three throughout: it neither swings nor forgives.
    const at = (day: number, hour: number) => day * 24 + hour;
    const read = (m: number, day: number, n = 0): Topic => ({ m, liveDay: -1, liveAt: null, readDay: day, readAt: at(day, 9) + n });
    const long: Topic = { m: 80, liveDay: 3, liveAt: at(3, 4), readDay: 5, readAt: at(5, 9) };
    const book = [long, ...[1, 1, 1, 2, 2, 2, 6, 6, 6].map((day, n) => read(10, day, n)), ...Array.from({ length: 10 }, () => topic(10))];
    expect(count(book, 7, 30).behindAt).toEqual([3, 3, 3, 3, 3, 3, 3]);
  });

  it('a doctor already behind who reads all Today shows on a day never ends it further behind', () => {
    // 60 minutes a day. Day 0 was missed, so one topic (58 minutes) is owed. Days 1 and 2 the doctor reads what Today
    // shows. On day 3 a 33-minute note goes live at 04:00 at the head; Today shows it alone, as the next (32 minutes)
    // does not fit after it, and the doctor reads it. The short notes further down would fit, but Today never
    // showed them: the count stays at one.
    const at = (day: number, hour: number) => day * 24 + hour;
    const read = (m: number, day: number, liveDay = -1): Topic => ({ m, liveDay, liveAt: liveDay < 0 ? null : at(liveDay, 4), readDay: day, readAt: at(day, 9) });
    const book = [read(33, 3, 3), read(58, 1), read(58, 2), topic(32), topic(5), topic(4), ...Array.from({ length: 6 }, () => topic(40))];
    expect(count(book, 4, 60).behindAt).toEqual([1, 1, 1, 1]);
  });
  it('the bank pays off what is owed at the weight it was owed at, so the count does not move with the order of what is unread (review 4 M2)', () => {
    // 30 minutes a day. Day 0 leaves a 25-minute note undone (owed). On day 1 the doctor reads a 50-minute note in
    // one day (a day saved: 30 minutes banked), which covers the 25. Whatever is unread next, cheap or not, the
    // count is the same that evening and the next morning.
    const owedThenPaid = (next: number) => [topic(25), topic(50, 1), topic(next), topic(20)];
    for (const next of [5, 28]) expect(count(owedThenPaid(next), 2, 30).behindAt, `next ${next}`).toEqual([1, 0]);
  });

  it('never falls over a day with nothing read, whatever was read before and however long the notes are (review 4 M2)', () => {
    const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
    for (let seed = 1; seed <= 300; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const days = 30;
      // A third of the notes are longer than the daily time; half go live during the plan, at any hour.
      const book: Topic[] = Array.from({ length: 40 }, () => {
        const liveDay = r() < 0.5 ? -1 : Math.floor(r() * days);
        return { m: r() < 0.3 ? daily + 1 + Math.floor(r() * daily * 2) : 4 + Math.floor(r() * (daily - 4)), liveDay, liveAt: liveDay < 0 ? null : liveDay * 24 + r() * 24, readDay: null, readAt: null };
      });
      // A doctor who reads on some days: the first unread notes there are, sometimes more than a day's worth.
      const reading = new Set<number>();
      for (let d = 0; d < days; d += 1) {
        if (r() < 0.45) continue;
        const hour = d * 24 + 6 + r() * 16;
        const there = book.filter((t) => t.readDay === null && (t.liveDay < d || (t.liveDay === d && t.liveAt! <= hour)));
        there.slice(0, 1 + Math.floor(r() * 4)).forEach((t, n) => Object.assign(t, { readDay: d, readAt: hour + n / 100 }));
        if (there.length) reading.add(d);
      }
      const { behindAt } = count(book, days, daily);
      for (let d = 1; d < days; d += 1) if (!reading.has(d)) expect(behindAt[d], `book ${seed}, day ${d}: ${behindAt.join(' ')}`).toBeGreaterThanOrEqual(behindAt[d - 1]!);
    }
  });

  it('a note that goes live late in the day does not make a missed day cheaper (review 5 M1)', () => {
    // 30 minutes a day, 10-minute notes, nothing read. A 25-minute note goes live at 23:00 every day at the head of
    // the plan. Each day began with three 10-minute notes laid on it, and that is what it asked.
    const late = Array.from({ length: 4 }, (_, d): Topic => ({ m: 25, liveDay: d, liveAt: d * 24 + 23, readDay: null, readAt: null }));
    expect(count([...late, ...Array.from({ length: 40 }, () => topic(10))], 4, 30).behindAt).toEqual([3, 6, 9, 12]);
  });

  it('a day is done when the doctor read what Today laid on it as it began, though a quick read made Today offer more', () => {
    // 30 minutes a day; two 14-minute notes and a 5-minute one. In the morning Today lays the two (the third does not
    // fit). The doctor reads both quickly, so by their new speed the third now fits and Today offers it. Stopping
    // there is still a done day: they read the plan the day began with.
    const at = (day: number, hour: number) => day * 24 + hour;
    const quick = (_day: number, moment: number) => (t: Topic) => (moment >= at(0, 10) ? Math.round(t.m * 0.8) : t.m);
    const a: Topic = { m: 14, liveDay: -1, liveAt: null, readDay: 0, readAt: at(0, 9) };
    const b: Topic = { m: 14, liveDay: -1, liveAt: null, readDay: 0, readAt: at(0, 10) };
    expect(replay([a, b, topic(5), topic(20)], 1, 30, quick).behindAt).toEqual([0]);
    // Reading only the first leaves the second undone, by the morning's plan and by the one after the read.
    expect(replay([a, topic(14), topic(5), topic(20)], 1, 30, quick).behindAt).toEqual([1]);
  });

  it('a day counts towards a long note only when that note led the plan all day', () => {
    const at = (day: number, hour: number) => day * 24 + hour;
    const late = (m: number, day: number, readDay: number | null = null): Topic => ({ m, liveDay: day, liveAt: at(day, 12), readDay, readAt: readDay === null ? null : at(readDay, 9) });
    // An empty plan; a 51-minute note (two days at 30) goes live at noon. That day is not one of its two.
    expect(count([late(51, 0)], 3, 30).behindAt).toEqual([0, 0, 1]);
    // 15 minutes a day. A 53-minute note (four days) leads for two days; at noon on the third a 22-minute one (two
    // days) goes live ahead of it. The doctor who then does what Today shows finishes the new note on the fourth day
    // and the first on the sixth, and is never behind.
    const follower = [late(22, 2, 3), topic(53, 5), topic(10)];
    expect(count(follower, 6, 15)).toEqual({ behindAt: [0, 0, 0, 0, 0, 0], behind: 0 });
    // Reading nothing, the new note is owed after the two whole days it led, and the first one after its own.
    expect(count([late(22, 2), topic(53), topic(10)], 7, 15).behindAt).toEqual([0, 0, 0, 0, 1, 1, 2]);
  });

  it('KNOWN LIMIT: while a new long note takes the head of the plan every day, a doctor who reads nothing is not shown behind', () => {
    // 30 minutes a day; each noon a 45-minute note goes live ahead of the last. Doing what Today shows finishes
    // nothing either (each day Today shows a new note), and the planner sees only finished notes: it cannot tell.
    const at = (day: number, hour: number) => day * 24 + hour;
    const notes = Array.from({ length: 5 }, (_, n): Topic => ({ m: 45, liveDay: 4 - n, liveAt: at(4 - n, 12), readDay: null, readAt: null }));
    expect(count(notes, 5, 30).behindAt).toEqual([0, 0, 0, 0, 0]);
    // Once the notes stop coming, the count starts: each note is owed after the two days it takes.
    expect(count(notes, 9, 30).behindAt.slice(5)).toEqual([0, 1, 1, 2]);
  });
});
