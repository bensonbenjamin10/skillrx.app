import { describe, expect, it } from 'vitest';
import { replay, type Replayed } from './gap';
import { plan, schedule } from './planner';
import { book, breathe, dateOf, LONG_RUN, moment, NONE, note, rng, START, walk, type Kind } from './testkit/doctors';
import { replay as replayBefore } from './testkit/one-number/gap';
import { plan as planBefore, schedule as scheduleBefore } from './testkit/one-number/planner';

/**
 * A day can have its own minutes and a doctor can choose what to read first (Plan with Rx). With neither, the
 * planner must give exactly what it gave before: no doctor's plan or count moves because the planner learnt this.
 * The planner as it was is kept in `testkit/one-number`.
 */
type Topic = Replayed & { m: number };

describe('with no set days and nothing chosen first, the planner is what it was', () => {
  it('schedule: any minutes, any daily time, any minutes already spent today', () => {
    for (let seed = 1; seed <= 2000; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const minutes = Array.from({ length: Math.floor(r() * 30) }, () => 1 + Math.floor(r() * 150));
      const spent = Math.floor(r() * 100);
      expect(schedule(minutes, daily, spent), `seed ${seed}`).toEqual(scheduleBefore(minutes, daily, spent));
      expect(schedule(minutes, () => daily, spent), `seed ${seed}, as a day's own minutes`).toEqual(scheduleBefore(minutes, daily, spent));
    }
  });

  it('replay: notes read and unread, published at any hour, long and short, with minutes read ahead', () => {
    for (let seed = 1; seed <= 1500; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const topics: Topic[] = Array.from({ length: 30 }, () => {
        const liveDay = r() < 0.5 ? -1 : Math.floor(r() * 25);
        const readDay = r() < 0.4 ? Math.floor(r() * 25) : null;
        const read = readDay !== null && readDay >= Math.max(0, liveDay) ? readDay : null;
        return { m: r() < 0.3 ? daily + 1 + Math.floor(r() * daily * 3) : 4 + Math.floor(r() * daily), liveDay, liveAt: liveDay < 0 ? null : liveDay * 24 + r() * 24, readDay: read, readAt: read === null ? null : read * 24 + r() * 24 };
      });
      const ahead = Math.floor(r() * 40);
      const flat = () => (t: Topic) => t.m;
      expect(replay(topics, 25, () => daily, flat, ahead), `seed ${seed}`).toEqual(replayBefore(topics, 25, daily, flat, ahead));
    }
  });

  it('replay: with the reading speed changing from day to day, so notes cross the daily time both ways (review of the plan, M2)', () => {
    for (let seed = 1; seed <= 2000; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const speed = Array.from({ length: 40 }, () => 0.6 + Math.round(r() * 20) / 20);
      const topics: Topic[] = Array.from({ length: 25 }, () => {
        const liveDay = r() < 0.6 ? -1 : Math.floor(r() * 20);
        const readDay = r() < 0.3 ? Math.max(0, liveDay) + Math.floor(r() * 10) : null;
        return { m: Math.round(daily * (0.6 + r() * 1.2)), liveDay, liveAt: liveDay < 0 ? null : liveDay * 24 + r() * 24, readDay, readAt: readDay === null ? null : readDay * 24 + r() * 24 };
      });
      const at = (day: number) => (t: Topic) => Math.max(1, Math.round(t.m * speed[day]!));
      expect(replay(topics, 20, () => daily, at), `seed ${seed}`).toEqual(replayBefore(topics, 20, daily, at));
    }
  });

  it('a note in hand that a faster reading speed brings under the daily time is laid with the notes after it, as before (M2)', () => {
    // 30 a day, nothing read. A is 40 minutes at day 0's speed and 28 from day 1; then B of 2 and C of 30.
    const [a, b, c] = [0, 1, 2].map((): Topic => ({ m: 0, liveDay: -1, liveAt: null, readDay: null, readAt: null }));
    const at = (day: number) => (t: Topic) => (t === a ? (day === 0 ? 40 : 28) : t === b ? 2 : 30);
    expect(replay([a!, b!, c!], 2, () => 30, at).behindAt).toEqual([0, 2]);
    expect(replayBefore([a!, b!, c!], 2, 30, at).behindAt).toEqual([0, 2]);
  });

  it('a long note that a day with reading left owed is still taken in hand when it leads the plan, as before (review of PR 78, H1)', () => {
    // 30 a day: three notes of 10, one of 70, then tens. Nothing on day 1, one topic on day 2, two on day 3, then nothing.
    const topics = [10, 10, 10, 70, ...Array.from({ length: 20 }, () => 10)].map((m, k) => note(`t${k}`, k + 1, false, m));
    const read = (slug: string, day: number, n = 0) => ({ slug, date: dateOf(day), at: moment(dateOf(day), 9) + n, readingSeconds: null });
    const finished = [read('t0', 2), read('t1', 3), read('t2', 3, 1)];
    const counts: number[] = [];
    for (const day of [3, 4, 5, 6, 7]) {
      const input = { topics, tasterSlug: null, segment: 'resident' as const, dailyMinutes: 30, start: START, today: dateOf(day), finished: finished.filter((f) => f.date < dateOf(day)) };
      const { today: _today, finishedToday: _f, ...now } = plan(input);
      expect(now, `morning ${day}`).toEqual(planBefore(input));
      counts.push(now.behind);
    }
    expect(counts).toEqual([4, 4, 4, 4, 5]);
  });

  it('plan: every plan shown to generated doctors (a follower, a by-the-clock reader, a skipper) is the same, field for field', async () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const kind of ['strict', 'clock', 'skip'] as Kind[]) {
        const r = rng(seed * 7 + kind.length);
        const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
        const notes = book(r, daily, 30, { long: seed % 2 === 0 });
        const hours = Array.from({ length: 30 }, () => [1 + Math.floor(r() * 7), 9 + Math.floor(r() * 6), 16 + Math.floor(r() * 8)]);
        const seconds = (m: number): number | null => (r() < 0.3 ? null : Math.round(m * 60 * (0.5 + r() * 1.5)));
        const w = walk(notes, daily, 30, NONE, kind, { looks: (d) => (seed % 3 ? hours[d]!.slice(0, 1) : hours[d]!), seconds, r, keep: true });
        for (const s of w.shown) {
          const { set: _set, firsts: _firsts, ...input } = s.input;
          const { today, finishedToday: _f, ...rest } = s.plan;
          expect(rest, `seed ${seed}, ${kind}, day ${s.day} at ${s.hour}`).toEqual(planBefore(input));
          expect(today).toEqual({ minutes: daily, set: false, resumes: null });
          // The same with the fields left out, as the product calls it today.
          expect(plan(input)).toEqual(s.plan);
        }
        await breathe();
      }
    }
  }, LONG_RUN);
});
