import { describe, expect, it } from 'vitest';
import { plan, type MapTopic } from './planner';
import { reasonFor, todayFrom, topicsAround, weekOf } from './today';

const topic = (slug: string, chapter: number, highYield: boolean): MapTopic => ({
  slug, title: slug === 'fuo' ? 'Fever of unknown origin' : `Topic ${slug}`, chapter: { number: chapter, title: `Chapter ${chapter}` }, order: 1, highYield,
  segments: [{ segment: 'resident', minutes: 12 }], sections: ['What counts as FUO'], checks: 3,
});
const topics = [topic('fuo', 20, true), topic('ie', 128, true), topic('cap', 126, false)];
const base = { topics, tasterSlug: 'fuo', segment: 'resident' as const, dailyMinutes: 30, start: '2026-12-10', today: '2026-12-10', finished: [] };
const input = (p = plan(base), extra = {}) => ({
  plan: p, tasterSlug: 'fuo', today: '2026-12-10', start: '2026-12-10', exam: { id: 'exit-exam', name: 'Exit exam', date: '2028-05-15' },
  dailyMinutes: 30 as const, activeDates: new Set<string>(), reminder: null, firstDay: true, ...extra,
});

describe('Today', () => {
  it('day one: the taster as the one session, as long as its reading time, with the countdown and Rx’s reason', () => {
    const t = todayFrom(input());
    expect(t.status).toBe('ready');
    expect(t.exam).toMatchObject({ daysLeft: 522, monthsLeft: 17 });
    expect(t.session).toMatchObject({ minutes: 12, recall: null, questions: null, topic: { slug: 'fuo', taster: true, minutes: 12, checks: 3 } });
    expect(t.session!.reason).toMatch(/taster/);
    expect(t.progress).toMatchObject({ topicsDone: 0, topicsTotal: 3, percent: 0, week: 1 });
    expect(t.progress.chapters.map((c) => c.number)).toEqual([20, 128, 126]);
    expect(t.progress.topics).toEqual([{ title: 'Fever of unknown origin', state: 'now' }, { title: 'Topic ie', state: 'next' }, { title: 'Topic cap', state: 'next' }]);
    expect(t.progress.thisWeek).toEqual({ done: 0, total: 3 });
    expect(t.firstMock).toBe('2027-01-03');
  });

  it('recall leads the session when there are cards to recall: its minutes are added to the topic’s', () => {
    const t = todayFrom(input(undefined, { recall: { cards: 8, minutes: 3, answered: 0 } }));
    expect(t.session).toMatchObject({ minutes: 15, recall: { cards: 8, minutes: 3 }, topic: { minutes: 12 } });
    expect(t.recall).toEqual({ cards: 8, minutes: 3, answered: 0 });
  });

  it('recall done today: no recall step left in the session, and Today still says it was done; none due and none rated is null', () => {
    const done = todayFrom(input(undefined, { recall: { cards: 0, minutes: 0, answered: 6 } }));
    expect(done.session).toMatchObject({ minutes: 12, recall: null });
    expect(done.recall).toEqual({ cards: 0, minutes: 0, answered: 6 });
    expect(todayFrom(input(undefined, { recall: { cards: 0, minutes: 0, answered: 0 } })).recall).toBeNull();
    expect(todayFrom(input()).recall).toBeNull();
  });

  it('cards due after today’s topic is done: no session, but Today’s recall still leads to them', () => {
    const p = plan({ ...base, dailyMinutes: 15, finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }] });
    const t = todayFrom(input(p, { firstDay: false, recall: { cards: 4, minutes: 2, answered: 0 } }));
    expect(t).toMatchObject({ status: 'doneToday', session: null, recall: { cards: 4, minutes: 2, answered: 0 } });
  });

  it('the reason names the exam and high yield, or the chapter for the rest, and a gap behind the plan', () => {
    const p = plan({ ...base, today: '2026-12-12', finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }] });
    expect(reasonFor(p, p.current!, 'fuo', 'Exit exam', false)).toBe(
      'High-yield for your exit exam, so it comes first. You are 2 topics behind the plan; this one closes the gap.',
    );
    const rest = { ...topics[2]!, minutes: 12, noteMinutes: 12 };
    expect(reasonFor({ ...p, onPace: true }, rest, 'fuo', 'NEET PG', false)).toMatch(/^High-yield topics come first; with those done, Topic cap is next in Chapter 126\.$/);
  });

  it('after today’s topic: done for today, tomorrow’s topic offered, progress counted in topics (the bar and the count agree)', () => {
    const p = plan({ ...base, dailyMinutes: 15, finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }] });
    const t = todayFrom(input(p, { firstDay: false }));
    expect(t.status).toBe('doneToday');
    expect(t.session).toBeNull();
    expect(t.next?.slug).toBe('ie');
    expect(t.progress).toMatchObject({ topicsDone: 1, percent: 33 });
    expect(t.progress.chapters[0]).toEqual({ number: 20, title: 'Chapter 20', done: 1, total: 1 });
    // The finished topic stays listed, by its note title; tomorrow's topic is next, not now, on a done-for-today day.
    expect(t.progress.topics).toEqual([
      { title: 'Fever of unknown origin', state: 'done' },
      { title: 'Topic ie', state: 'next' },
      { title: 'Topic cap', state: 'next' },
    ]);
  });

  it('the path list tags the first unfinished topic now only while it is today’s session', () => {
    const finished = [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }];
    const done = plan({ ...base, dailyMinutes: 15, finished });
    expect(done.status).toBe('doneToday');
    expect(topicsAround(done, 1).find((x) => x.title === 'Topic ie')?.state).toBe('next');
    expect(topicsAround(done, 1).some((x) => x.state === 'now')).toBe(false);
    const ready = plan({ ...base, today: '2026-12-11', finished });
    expect(ready.status).toBe('ready');
    expect(topicsAround(ready, 1).find((x) => x.title === 'Topic ie')?.state).toBe('now');
  });

  it('a finished week keeps its finished topics listed, and its count says so', () => {
    const finished = ['fuo', 'ie', 'cap'].map((slug) => ({ slug, date: '2026-12-10', readingSeconds: null }));
    const t = todayFrom(input(plan({ ...base, finished }), { firstDay: false }));
    expect(t.progress).toMatchObject({ topicsDone: 3, topicsTotal: 3, percent: 100, thisWeek: { done: 3, total: 3 } });
    expect(t.progress.topics.map((x) => x.state)).toEqual(['done', 'done', 'done']);
  });

  it('lists this week’s topics (and only those), with any left over from an earlier week: the count is the list’s (A36)', () => {
    const many = Array.from({ length: 10 }, (_, n) => topic(`t${n}`, 1, false));
    const p0 = { ...base, topics: many, tasterSlug: null, dailyMinutes: 15 as const };
    // One 12-minute topic a day at 15 minutes: week 1 holds the first seven.
    const w1 = todayFrom(input(plan(p0), { tasterSlug: null }));
    expect(w1.progress.topics.map((x) => x.title)).toEqual(many.slice(0, 7).map((x) => x.title));
    expect(w1.progress.thisWeek).toEqual({ done: 0, total: 7 });
    // Day 9 (week 2) with three read: the four left from week 1 stay listed, then week 2's three; the path is 3 of 10.
    const finished = ['t0', 't1', 't2'].map((slug) => ({ slug, date: '2026-12-11', readingSeconds: null }));
    const w2 = todayFrom(input(plan({ ...p0, today: '2026-12-19', finished }), { tasterSlug: null, today: '2026-12-19', firstDay: false }));
    expect(w2.progress.week).toBe(2);
    expect(w2.progress.topics.map((x) => x.title)).toEqual(many.slice(3, 10).map((x) => x.title));
    expect(w2.progress.topics[0]!.state).toBe('now');
    expect(w2.progress).toMatchObject({ thisWeek: { done: 0, total: 7 }, topicsDone: 3, topicsTotal: 10, percent: 30 });
  });

  it('the week runs Monday to Sunday; the streak counts back from today, or from yesterday before today counts', () => {
    // 10 Dec 2026 is a Thursday.
    const w = weekOf('2026-12-10', new Set(['2026-12-07', '2026-12-08', '2026-12-09']));
    expect(w.days.map((d) => d.date)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(w.days.map((d) => d.active)).toEqual([true, true, true, false, false, false, false]);
    expect(w.streak).toBe(3);
    expect(weekOf('2026-12-10', new Set(['2026-12-10', '2026-12-09'])).streak).toBe(2);
    expect(weekOf('2026-12-10', new Set(['2026-12-08'])).streak).toBe(0);
  });
});
