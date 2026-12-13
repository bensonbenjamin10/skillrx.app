import type { BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { planDates } from '../domain/laid';
import { plan } from '../domain/planner';
import { finishesOf, topicsOf } from './plan-sources.service';

const topic = (slug: string, order: number, liveSince: string | null, minutes = 14, highYield = false) => ({ slug, title: slug, order, highYield, segments: [{ segment: 'resident' as const, minutes }], version: 1, sections: [], checks: 0, reviewedBy: 'Dr A', reviewedAt: liveSince, liveSince });
const map = (topics: ReturnType<typeof topic>[]) => ({ book: { slug: 'b', title: 'B', edition: '1e', shortLabel: 'B1', specialtyId: 'medicine' }, chapters: [{ number: 1, title: 'One', pages: { from: 1, to: 2 }, part: null, topics }] }) as unknown as BookToc;

describe('what the planner is given: dates in the doctor’s zone, and the exact moments', () => {
  it('a topic carries the day and the moment its note was first published', () => {
    // 03:00 UTC on the 2nd is 08:30 on the 2nd in India; 20:00 UTC on the 1st is 01:30 on the 2nd there, which is
    // still the reading day of the 1st (the day turns at 4 am).
    const [t, night, always] = topicsOf(map([topic('a', 1, '2026-12-02T03:00:00.000Z'), topic('n', 2, '2026-12-01T20:00:00.000Z'), topic('b', 3, null)]), 'Asia/Kolkata');
    expect(t).toMatchObject({ slug: 'a', liveOn: '2026-12-02', liveAt: Date.parse('2026-12-02T03:00:00.000Z') });
    expect(night).toMatchObject({ slug: 'n', liveOn: '2026-12-01', liveAt: Date.parse('2026-12-01T20:00:00.000Z') });
    expect(always).toMatchObject({ slug: 'b', liveOn: null, liveAt: null });
  });

  it('a publication date that cannot be read counts as always there, and does not stop the plan', () => {
    expect(topicsOf(map([topic('a', 1, 'not a date')]), 'Asia/Kolkata')[0]).toMatchObject({ slug: 'a', liveOn: null, liveAt: null });
  });

  it('a finish carries the doctor’s reading day and its moment: one after midnight belongs to the evening before', () => {
    const at = new Date('2026-12-01T20:00:00.000Z'); // 01:30 on the 2nd in India
    const morning = new Date('2026-12-02T00:30:00.000Z'); // 06:00 on the 2nd
    expect(finishesOf([{ topicSlug: 'a', completedAt: at, readingSeconds: 600 }, { topicSlug: 'b', completedAt: morning, readingSeconds: null }], 'Asia/Kolkata')).toEqual([
      { slug: 'a', date: '2026-12-01', at: at.getTime(), readingSeconds: 600 },
      { slug: 'b', date: '2026-12-02', at: morning.getTime(), readingSeconds: null },
    ]);
  });

  it('so the order of a day’s reading and publishing reaches the count of topics behind', () => {
    // 30 minutes a day, on the plan's second day (its first asks nothing). The day lays `a` and `b` (14 minutes each). The doctor reads `a` at 09:00. At
    // 10:00 a 40-minute high-yield note goes live at the head of the plan: looking then, Today shows the day as done
    // (40 does not fit after 14). At 12:00 a 2-minute one goes live ahead of it, which would fit. The day was done
    // by the plan the doctor could have seen at 10:00; only the exact times can tell.
    const hour = (h: number) => `2026-12-01T${String(h).padStart(2, '0')}:00:00.000Z`;
    const old = '2026-11-01T00:00:00.000Z';
    const topics = topicsOf(map([topic('short', 1, hour(12), 2, true), topic('long', 2, hour(10), 40, true), topic('a', 3, old), topic('b', 4, old)]), 'UTC');
    const finished = finishesOf([{ topicSlug: 'a', completedAt: new Date(hour(9)), readingSeconds: null }], 'UTC');
    const on = { tasterSlug: null, segment: 'resident' as const, dailyMinutes: 30, start: '2026-11-30', today: '2026-12-02' };
    expect(plan({ ...on, topics, finished }).behindAt).toEqual([0, 0]);
    // With the dates alone, the day's plans are the one it began with (`b` left) and the one it ended with (`short` left).
    const dated = plan({ ...on, topics: topics.map((t) => ({ ...t, liveAt: null })), finished: finished.map((f) => ({ ...f, at: null })) });
    expect(dated.behindAt).toEqual([0, 1]);
  });
});

describe('the plan follows the doctor’s reading day (R1-44)', () => {
  const TZ = 'Asia/Kolkata';
  /** A moment in India: `day` days after 1 Dec 2026, at `hour` o'clock there (25 is 1 am the next morning). */
  const ist = (day: number, hour: number) => new Date(Date.parse('2026-11-30T18:30:00.000Z') + (day * 24 + hour) * 3600e3);
  const book = (count: number, minutes: number) => map(Array.from({ length: count }, (_, k) => topic(`t${k}`, k + 1, null, minutes)));
  type Finish = { topicSlug: string; completedAt: Date; readingSeconds: number | null };
  const planAt = (started: Date, daily: 15 | 30 | 45 | 60, toc: BookToc, fins: Finish[], now: Date, tasterSlug: string | null = null) => {
    const when = planDates(started, TZ, now);
    return plan({ topics: topicsOf(toc, when.tz), tasterSlug, segment: 'resident', dailyMinutes: daily, start: when.start, today: when.today, finished: finishesOf(fins.filter((f) => f.completedAt <= now), when.tz) });
  };

  it('a doctor who reads late every night, all that Today shows, is never behind (review 4 H2)', () => {
    // 30 minutes a day and 14-minute notes: Today lays two a night. Opening it at 23:50, the second note ends at
    // 00:18. With a day that turned at midnight that note counted for the next day, and the count grew.
    for (const opens of [21.5, 23 + 50 / 60, 25.5, 26.9]) {
      const toc = book(40, 14);
      const started = ist(0, 9);
      const fins: Finish[] = [];
      for (let day = 0; day < 12; day++) {
        const noon = planAt(started, 30, toc, fins, ist(day, 12));
        expect([noon.behind, noon.onPace !== false], `opening at ${opens}, noon of day ${day}`).toEqual([0, true]);
        let clock = opens;
        for (;;) {
          const p = planAt(started, 30, toc, fins, ist(day, clock));
          if (p.status !== 'ready' || !p.current) break;
          clock += p.current.minutes / 60;
          fins.push({ topicSlug: p.current.slug, completedAt: ist(day, clock), readingSeconds: p.current.minutes * 60 });
        }
        // Once the night's work is done, Today does not ask for a new day's reading until 4 am.
        expect(planAt(started, 30, toc, fins, ist(day, 27.9)), `opening at ${opens}, 3:54 am after night ${day}`).toMatchObject({ status: 'doneToday', behind: 0 });
      }
      expect(fins, `opening at ${opens}`).toHaveLength(24);
      expect(planAt(started, 30, toc, fins, ist(12, 12)).behindAt).toEqual(Array.from({ length: 12 }, () => 0));
    }
  });

  it('a doctor who reads across dawn every morning, 05:50 to 06:20, is in one day and never behind (D-56)', () => {
    /** Opens Today at `opens` each morning and reads all it lays; what Today said at noon, day by day. */
    const mornings = (opens: number, days: number) => {
      const toc = book(60, 14);
      const started = ist(0, 9);
      const fins: Finish[] = [];
      const noon: number[] = [];
      for (let day = 1; day <= days; day++) {
        let clock = opens;
        for (;;) {
          const p = planAt(started, 30, toc, fins, ist(day, clock));
          if (p.status !== 'ready' || !p.current) break;
          clock += p.current.minutes / 60;
          fins.push({ topicSlug: p.current.slug, completedAt: ist(day, clock), readingSeconds: p.current.minutes * 60 });
        }
        noon.push(planAt(started, 30, toc, fins, ist(day, 12)).behind);
      }
      return { noon, read: fins.length };
    };
    // With a day that turned at 6 am the second note ended in the next day: every other morning said All done, and
    // the count grew by two every two days (PR 75's review, H1).
    expect(mornings(5 + 50 / 60, 10)).toEqual({ noon: Array.from({ length: 10 }, () => 0), read: 20 });
    // The limit that stays (path.md, the planner): a hard cut keeps the fault at its own hour. A doctor who reads
    // from 3:50 to 4:20 every morning is split as the dawn reader was. Pinned so a change to it is seen.
    expect(mornings(3 + 50 / 60, 10).noon).toEqual([0, 0, 2, 2, 4, 4, 6, 6, 8, 8]);
  });

  it('a doctor who signs up in the evening and reads only the taster is on pace the next morning (review 4 M3)', () => {
    for (const daily of [15, 30, 45, 60] as const) {
      const toc = book(25, 12);
      const started = ist(0, 21);
      const fins: Finish[] = [{ topicSlug: 't0', completedAt: ist(0, 21.4), readingSeconds: 12 * 60 }];
      expect(planAt(started, daily, toc, fins, ist(1, 8), 't0'), `${daily} minutes a day`).toMatchObject({ behind: 0, onPace: true, behindAt: [0] });
      // The second day is a day like any other: nothing read on it, and its topics are owed, less the taster, which
      // was read ahead of the plan (at 15 minutes a day the day lays one topic, and the taster pays for it).
      expect(planAt(started, daily, toc, fins, ist(2, 8), 't0').behind, `${daily} minutes a day, a day later`).toBe({ 15: 0, 30: 1, 45: 2, 60: 4 }[daily]);
    }
  });

  it('a doctor who signs up after midnight starts on the evening’s reading day, and owes nothing at 4 am', () => {
    const toc = book(25, 12);
    const started = ist(0, 25); // 1 am on the 2nd: the reading day of the 1st
    expect(planDates(started, TZ, ist(0, 25.5))).toMatchObject({ start: '2026-12-01', today: '2026-12-01' });
    expect(planAt(started, 30, toc, [], ist(1, 7))).toMatchObject({ behind: 0, behindAt: [0] });
  });
});
