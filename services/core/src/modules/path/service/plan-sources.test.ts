import type { BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { plan } from '../domain/planner';
import { finishesOf, topicsOf } from './plan-sources.service';

const topic = (slug: string, order: number, liveSince: string | null, minutes = 14, highYield = false) => ({ slug, title: slug, order, highYield, segments: [{ segment: 'resident' as const, minutes }], version: 1, sections: [], checks: 0, reviewedBy: 'Dr A', reviewedAt: liveSince, liveSince });
const map = (topics: ReturnType<typeof topic>[]) => ({ book: { slug: 'b', title: 'B', edition: '1e', shortLabel: 'B1', specialtyId: 'medicine' }, chapters: [{ number: 1, title: 'One', pages: { from: 1, to: 2 }, part: null, topics }] }) as unknown as BookToc;

describe('what the planner is given: dates in the doctor’s zone, and the exact moments', () => {
  it('a topic carries the day and the moment its note was first published', () => {
    // 20:00 UTC on the 1st is 01:30 on the 2nd in India.
    const [t, always] = topicsOf(map([topic('a', 1, '2026-12-01T20:00:00.000Z'), topic('b', 2, null)]), 'Asia/Kolkata');
    expect(t).toMatchObject({ slug: 'a', liveOn: '2026-12-02', liveAt: Date.parse('2026-12-01T20:00:00.000Z') });
    expect(always).toMatchObject({ slug: 'b', liveOn: null, liveAt: null });
  });

  it('a publication date that cannot be read counts as always there, and does not stop the plan', () => {
    expect(topicsOf(map([topic('a', 1, 'not a date')]), 'Asia/Kolkata')[0]).toMatchObject({ slug: 'a', liveOn: null, liveAt: null });
  });

  it('a finish carries the doctor’s date and its moment', () => {
    const at = new Date('2026-12-01T20:00:00.000Z');
    expect(finishesOf([{ topicSlug: 'a', completedAt: at, readingSeconds: 600 }], 'Asia/Kolkata')).toEqual([{ slug: 'a', date: '2026-12-02', at: at.getTime(), readingSeconds: 600 }]);
  });

  it('so the order of a day’s reading and publishing reaches the count of topics behind', () => {
    // 30 minutes a day. The plan's first day lays `a` and `b` (14 minutes each). The doctor reads `a` at 09:00. At
    // 10:00 a 40-minute high-yield note goes live at the head of the plan: looking then, Today shows the day as done
    // (40 does not fit after 14). At 12:00 a 2-minute one goes live ahead of it, which would fit. The day was done
    // by the plan the doctor could have seen at 10:00; only the exact times can tell.
    const hour = (h: number) => `2026-12-01T${String(h).padStart(2, '0')}:00:00.000Z`;
    const old = '2026-11-01T00:00:00.000Z';
    const topics = topicsOf(map([topic('short', 1, hour(12), 2, true), topic('long', 2, hour(10), 40, true), topic('a', 3, old), topic('b', 4, old)]), 'UTC');
    const finished = finishesOf([{ topicSlug: 'a', completedAt: new Date(hour(9)), readingSeconds: null }], 'UTC');
    const on = { tasterSlug: null, segment: 'resident' as const, dailyMinutes: 30, start: '2026-12-01', today: '2026-12-02' };
    expect(plan({ ...on, topics, finished }).behindAt).toEqual([0]);
    // With the dates alone, the day's plans are the one it began with (`b` left) and the one it ended with (`short` left).
    const dated = plan({ ...on, topics: topics.map((t) => ({ ...t, liveAt: null })), finished: finished.map((f) => ({ ...f, at: null })) });
    expect(dated.behindAt).toEqual([1]);
  });
});
