import { describe, expect, it } from 'vitest';
import { plan, type Finished, type MapTopic } from './planner';
import { thisWeekOf, type ThisWeekInput } from './this-week';

const topic = (n: number): MapTopic => ({
  slug: `t${n}`, title: `Topic ${n}`, chapter: { number: n, title: `Chapter ${n}` }, order: 1, highYield: false,
  segments: [{ segment: 'resident', minutes: 15 }], sections: [], checks: 0,
});
const many = (n: number) => Array.from({ length: n }, (_, i) => topic(i + 1));
const read = (n: number, date: string): Finished => ({ slug: `t${n}`, date, readingSeconds: null });
// 24 Dec 2026 is a Thursday; two 15-minute notes fill a 30-minute day.
const base = { topics: many(20), tasterSlug: null, segment: 'resident' as const, dailyMinutes: 30, start: '2026-12-21', today: '2026-12-24', finished: [] as Finished[] };
const week = (p: Partial<Parameters<typeof plan>[0]> = {}, extra: Partial<ThisWeekInput> = {}) => {
  const laid = plan({ ...base, ...p });
  return thisWeekOf({
    plan: laid, today: p.today ?? base.today, start: p.start ?? base.start, exam: { name: 'Exit exam', date: '2028-05-15' }, dailyMinutes: 30,
    session: laid.status === 'ready' ? (laid.current?.slug ?? null) : null, weeksLine: null, weeksVersion: 0, setAhead: () => false, ...extra,
  });
};
const slugs = (d: { notes: { slug: string }[] } | null) => d?.notes.map((n) => n.slug);

describe('this week on Today (ADR-0036)', () => {
  it('lists what is left today after the session’s note, the next day, then the rest of the week to Sunday', () => {
    const w = week({ finished: [read(1, '2026-12-21'), read(2, '2026-12-21'), read(3, '2026-12-22')] })!;
    expect(w.today.map((n) => n.slug)).toEqual(['t5']);
    expect(w.next?.on).toBe('2026-12-25');
    expect(slugs(w.next)).toEqual(['t6', 't7']);
    expect(w.rest.map((d) => [d.on, slugs(d)])).toEqual([['2026-12-26', ['t8', 't9']], ['2026-12-27', ['t10', 't11']]]);
    expect(w.done?.map((d) => [d.on, slugs(d)])).toEqual([['2026-12-21', ['t1', 't2']], ['2026-12-22', ['t3']]]);
    // Three read since Monday, of those and the eight laid Thursday to Sunday; the session's own note counts.
    expect([w.read, w.total]).toEqual([3, 11]);
  });

  it('on Sunday the next day is Monday, in the week after, and it is not counted in this week', () => {
    const w = week({ today: '2026-12-27' })!;
    expect(w.next?.on).toBe('2026-12-28');
    expect(w.rest).toEqual([]);
    expect([w.read, w.total]).toEqual([0, 2]);
  });

  it('on Monday the week is all ahead; what was read on Sunday belongs to the week before', () => {
    const w = week({ start: '2026-12-14', today: '2026-12-21', finished: [read(1, '2026-12-20')] })!;
    expect([w.read, w.total]).toEqual([0, 14]);
    expect(w.rest.map((d) => d.on)).toEqual(['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']);
  });

  it('a day set off is passed over; today off lists nothing today', () => {
    const friOff = week({ set: new Map([['2026-12-25', 0]]) })!;
    expect(friOff.next?.on).toBe('2026-12-26');
    expect(friOff.rest.map((d) => d.on)).toEqual(['2026-12-27']);
    const off = week({ set: new Map([['2026-12-24', 0]]) })!;
    expect(off.today).toEqual([]);
    expect(off.next?.on).toBe('2026-12-25');
  });

  it('today’s reading done: nothing later today, and the next day still shows', () => {
    const w = week({ finished: [read(1, '2026-12-24'), read(2, '2026-12-24')] })!;
    expect(w.today).toEqual([]);
    expect(slugs(w.next)).toEqual(['t3', 't4']);
  });

  it('a topic read on an earlier plan is in no week', () => {
    const w = week({ start: '2026-12-24', finished: [read(1, '2026-12-22')] })!;
    expect(w.read).toBe(0);
  });

  it('says the pace, the finish and what it is ahead of, in one line', () => {
    const on = { finished: many(6).map((_, i) => read(i + 1, `2026-12-2${1 + Math.floor(i / 2)}`)) };
    expect(week(on)!.line).toBe('On pace. At 30 min a day you finish all 20 notes on 30 Dec 2026, about 17 months before your exit exam.');
    expect(week()!.line).toMatch(/^You are 4 topics behind the plan\. At 30 min a day you finish all 20 notes on 2 Jan 2027, /);
    // The first day has no pace yet; a day set at other minutes before the finish says so.
    expect(week({ start: '2026-12-24' })!.line).toMatch(/^At 30 min a day you finish/);
    expect(week(on, { setAhead: () => true })!.line).toMatch(/^With your new weeks you finish/);
  });

  it('a whole book is "the book"; a finish after the exam is never "on pace"', () => {
    const w = week({ topics: many(120), start: '2026-12-24' }, { exam: { name: 'Exit exam', date: '2027-01-10' } })!;
    expect(w.line).toBe('At 30 min a day you finish the book on 21 Feb 2027, after your exit exam on Sun 10 Jan.');
    const on = week({ finished: many(6).map((_, i) => read(i + 1, `2026-12-2${1 + Math.floor(i / 2)}`)) }, { exam: { name: 'Exit exam', date: '2026-12-26' } })!;
    expect(on.line).toMatch(/^At 30 min a day/);
  });

  it('with every note read there is no line and nothing ahead; with nothing on the path there is no week', () => {
    const done = week({ topics: many(2), finished: [read(1, '2026-12-22'), read(2, '2026-12-24')] })!;
    expect(done).toMatchObject({ read: 2, total: 2, today: [], next: null, rest: [], line: null });
    expect(week({ topics: [] })).toBeNull();
  });
});
