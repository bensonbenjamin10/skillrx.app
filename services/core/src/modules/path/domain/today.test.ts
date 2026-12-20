import { describe, expect, it } from 'vitest';
import { plan, type MapTopic } from './planner';
import { reasonFor, todayFrom, weekOf } from './today';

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
  it('carries the Path’s finish date, the first topic laid after today with its day, and the days before the path began (R1-252)', () => {
    // Two 12-minute topics fill day one's 30 minutes; the third is laid on day two.
    const t = todayFrom(input(plan(base)));
    expect(t.finishBy).toBe('2026-12-11');
    expect(t.later).toMatchObject({ topic: { slug: 'cap' }, on: '2026-12-11' });
    // 10 Dec 2026 is a Thursday: Monday to Wednesday come before the path began.
    expect(t.week.days.map((d) => d.before)).toEqual([true, true, true, false, false, false, false]);
    expect(weekOf('2026-12-10', new Set()).days.every((d) => d.before === false)).toBe(true);
  });

  it('nothing laid after today: no later topic', () => {
    const one = plan({ ...base, topics: [topics[0]!] });
    expect(todayFrom(input(one)).later).toBeNull();
  });

  it('a day the doctor set off is sent as a day off, with the topic the plan picks up with (D-53)', () => {
    const off = plan({ ...base, set: new Map([['2026-12-10', 0]]) });
    expect(off.status).toBe('dayOff');
    const t = todayFrom(input(off));
    expect(t).toMatchObject({ status: 'dayOff', readAhead: false, session: null, next: { slug: 'fuo' } });
    // The day itself says it is off, and when the plan picks up; the cards still wait.
    expect(t.day).toEqual({ minutes: 0, set: true, resumes: '2026-12-11' });
    expect(todayFrom(input(off, { recall: { cards: 4, minutes: 2, answered: 0 } })).recall).toEqual({ cards: 4, minutes: 2, answered: 0 });
  });

  it('Today carries the day’s own time: an ordinary day, a short one, a long one; a run of days off names the day it picks up', () => {
    expect(todayFrom(input()).day).toEqual({ minutes: 30, set: false, resumes: null });
    expect(todayFrom(input(plan({ ...base, set: new Map([['2026-12-10', 15]]) }))).day).toEqual({ minutes: 15, set: true, resumes: null });
    expect(todayFrom(input(plan({ ...base, set: new Map([['2026-12-10', 60]]) }))).day).toEqual({ minutes: 60, set: true, resumes: null });
    const run = plan({ ...base, set: new Map([['2026-12-10', 0], ['2026-12-11', 0], ['2026-12-12', 0]]) });
    expect(todayFrom(input(run)).day).toEqual({ minutes: 0, set: true, resumes: '2026-12-13' });
  });

  it('a day off stays a day off after reading ahead on it, and offers the topic after', () => {
    const p = plan({ ...base, set: new Map([['2026-12-10', 0]]), finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: 700 }] });
    expect(p.status).toBe('dayOff');
    expect(todayFrom(input(p, { firstDay: false }))).toMatchObject({ status: 'dayOff', readAhead: true, session: null, next: { slug: 'ie' }, day: { minutes: 0, resumes: '2026-12-11' } });
  });

  it('a day off with no reading day left before the exam picks up nowhere', () => {
    const off = plan({ ...base, set: new Map([['2026-12-10', 0]]) });
    expect(todayFrom(input(off, { exam: { id: 'exit-exam', name: 'Exit exam', date: '2026-12-11' } })).day?.resumes).toBe('2026-12-11');
    expect(todayFrom(input(off, { exam: { id: 'exit-exam', name: 'Exit exam', date: '2026-12-10' } })).day?.resumes).toBeNull();
  });

  it('day one: the taster as the one session, as long as its reading time, with the countdown and Rx’s reason', () => {
    const t = todayFrom(input());
    expect(t.status).toBe('ready');
    expect(t.exam).toMatchObject({ daysLeft: 522, monthsLeft: 17 });
    expect(t.session).toMatchObject({ minutes: 12, recall: null, questions: null, topic: { slug: 'fuo', taster: true, minutes: 12, checks: 3 } });
    expect(t.session!.reason).toMatch(/taster/);
    expect(t.progress).toMatchObject({ topicsDone: 0, topicsTotal: 3, percent: 0, week: 1 });
    expect(t.progress.chapters.map((c) => c.number)).toEqual([20, 128, 126]);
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
    const p = plan({ ...base, today: '2026-12-13', finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }] });
    // Two behind: said as it is. Only a gap of one is closed by one extra read.
    expect(p.behind).toBe(2);
    expect(reasonFor(p, p.current!, 'fuo', 'Exit exam', false)).toBe('High-yield for your exit exam, so it comes first. You are 2 topics behind the plan. Each extra topic you read closes the gap by one.');
    const one = plan({ ...base, today: '2026-12-12', finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }] });
    expect(one.behind).toBe(1);
    expect(reasonFor(one, one.current!, 'fuo', 'Exit exam', false)).toBe('High-yield for your exit exam, so it comes first. You are 1 topic behind the plan. One extra topic closes the gap.');
    const rest = { ...topics[2]!, minutes: 12, noteMinutes: 12 };
    expect(reasonFor({ ...p, onPace: true }, rest, 'fuo', 'NEET PG', false)).toMatch(/^High-yield topics come first; with those done, Topic cap is next in Chapter 126\.$/);
    // What the doctor asked to read first is the reason, ahead of the book's order; the gap is still said.
    const kidney = { label: 'Kidney', kind: 'part' as const, slugs: new Set(['cap']) };
    expect(reasonFor({ ...p, onPace: true }, rest, 'fuo', 'NEET PG', false, kidney)).toBe('You asked to read Kidney first.');
    expect(reasonFor(one, rest, 'fuo', 'NEET PG', false, { ...kidney, kind: 'topic' })).toBe('You asked to read this first. You are 1 topic behind the plan. One extra topic closes the gap.');
    expect(reasonFor({ ...p, onPace: true }, rest, 'fuo', 'NEET PG', false, { ...kidney, slugs: new Set(['other']) })).toMatch(/^High-yield topics come first/);
  });

  it('after today’s topic: done for today, tomorrow’s topic offered, progress counted in topics (the bar and the count agree)', () => {
    const p = plan({ ...base, dailyMinutes: 15, finished: [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }] });
    const t = todayFrom(input(p, { firstDay: false }));
    expect(t.status).toBe('doneToday');
    expect(t.session).toBeNull();
    expect(t.next?.slug).toBe('ie');
    expect(t.progress).toMatchObject({ topicsDone: 1, percent: 33 });
    expect(t.progress.chapters[0]).toEqual({ number: 20, title: 'Chapter 20', done: 1, total: 1 });
  });

  it('a doctor back after a gap: today asks for a day’s reading, Rx names the gap, and the path’s count is the whole path', () => {
    const many = Array.from({ length: 10 }, (_, n) => topic(`t${n}`, 1, false));
    // One 12-minute topic a day at 15 minutes. Day 9 (week 2) with three read: the plan would have finished six more by yesterday.
    const finished = ['t0', 't1', 't2'].map((slug) => ({ slug, date: '2026-12-11', readingSeconds: null }));
    const p = plan({ ...base, topics: many, tasterSlug: null, dailyMinutes: 15, today: '2026-12-19', finished });
    const t = todayFrom(input(p, { tasterSlug: null, today: '2026-12-19', firstDay: false }));
    expect(t).toMatchObject({ status: 'ready', onPace: false });
    expect(t.session).toMatchObject({ minutes: 12, topic: { slug: 't3' } });
    expect(t.session!.reason).toMatch(/You are 6 topics behind the plan\. Each extra topic you read closes the gap by one\.$/);
    expect(t.progress).toMatchObject({ topicsDone: 3, topicsTotal: 10, percent: 30, week: 2 });
    // Today's one topic read: today is done, with the gap still five; nothing more is asked of today.
    const after = plan({ ...base, topics: many, tasterSlug: null, dailyMinutes: 15, today: '2026-12-19', finished: [...finished, { slug: 't3', date: '2026-12-19', readingSeconds: null }] });
    expect(todayFrom(input(after, { tasterSlug: null, today: '2026-12-19', firstDay: false }))).toMatchObject({ status: 'doneToday', session: null, next: { slug: 't4' }, onPace: false });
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

  // Thu 10 Dec 2026 is today; its week runs Mon 7 to Sun 13.
  it('the week marks the days set off, gone by or ahead; a day off that was read on has its tick too', () => {
    const w = weekOf('2026-12-10', new Set(['2026-12-07', '2026-12-08']), new Set(['2026-12-08', '2026-12-09', '2026-12-12']));
    expect(w.days.map((d) => `${d.date.slice(8)}${d.active ? ' read' : ''}${d.off ? ' off' : ''}`)).toEqual(['07 read', '08 read off', '09 off', '10', '11', '12 off', '13']);
    expect(weekOf('2026-12-10', new Set()).days.every((d) => d.off === false)).toBe(true);
  });

  it('a day off does not end the streak: it is passed over, and one that was read on counts (D-53)', () => {
    const streak = (active: string[], off: string[], today = '2026-12-10') => weekOf(today, new Set(active), new Set(off)).streak;
    // Read Mon and Tue, Wed off, today not yet read: the run of 2 stands; reading today makes it 3.
    expect(streak(['2026-12-07', '2026-12-08'], ['2026-12-09'])).toBe(2);
    expect(streak(['2026-12-07', '2026-12-08', '2026-12-10'], ['2026-12-09'])).toBe(3);
    // Read on the day off: it counts like any day.
    expect(streak(['2026-12-07', '2026-12-08', '2026-12-09'], ['2026-12-09'])).toBe(3);
    // Today is the day off: nothing changes from yesterday's run; reading on it adds one.
    expect(streak(['2026-12-08', '2026-12-09'], ['2026-12-10'])).toBe(2);
    expect(streak(['2026-12-08', '2026-12-09', '2026-12-10'], ['2026-12-10'])).toBe(3);
    // A run of days off is passed over whole; a missed day that was not set off still ends the run.
    expect(streak(['2026-12-05'], ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09'])).toBe(1);
    expect(streak(['2026-12-05', '2026-12-06'], ['2026-12-08', '2026-12-09'])).toBe(0);
    // Days off alone are no streak.
    expect(streak([], ['2026-12-08', '2026-12-09', '2026-12-10'])).toBe(0);
  });
});
