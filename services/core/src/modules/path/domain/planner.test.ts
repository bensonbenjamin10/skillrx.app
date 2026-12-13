import { describe, expect, it } from 'vitest';
import { noteMinutes, orderTopics, paceOf, plan, schedule, type MapTopic } from './planner';

const t = (slug: string, chapter: number, order: number, highYield: boolean, minutes = 12): MapTopic => ({
  slug,
  title: slug.toUpperCase(),
  chapter: { number: chapter, title: `Chapter ${chapter}` },
  order,
  highYield,
  segments: [{ segment: 'resident', minutes }, { segment: 'pg', minutes: minutes - 2 }, { segment: 'mbbs', minutes: minutes - 4 }],
  sections: ['One', 'Two'],
  checks: 3,
});
const map = [t('aki', 310, 1, true, 14), t('fuo', 20, 1, true, 12), t('cap', 126, 1, false, 13), t('ie', 128, 1, true, 14), t('dka', 404, 1, false, 14)];
const base = { topics: map, tasterSlug: 'fuo', segment: 'resident' as const, dailyMinutes: 30, start: '2026-12-10', today: '2026-12-10', finished: [] };

describe('planner', () => {
  it('orders the taster first, then high-yield in book order, then the rest in book order', () => {
    expect(orderTopics(map, 'fuo').map((x) => x.slug)).toEqual(['fuo', 'ie', 'aki', 'cap', 'dka']);
    expect(orderTopics(map, 'not-live').map((x) => x.slug)).toEqual(['fuo', 'ie', 'aki', 'cap', 'dka']);
    expect(orderTopics(map, null)[0]!.slug).toBe('fuo'); // high-yield, chapter 20
  });

  it("uses the note's minutes at the doctor's depth, or the nearest depth it has", () => {
    expect(noteMinutes(map[0]!, 'resident')).toBe(14);
    expect(noteMinutes(map[0]!, 'mbbs')).toBe(10);
    expect(noteMinutes(map[0]!, 'practice')).toBe(14); // no practice depth: the resident's
  });

  it('lays topics end to end, a day holding the daily time', () => {
    expect(schedule([12, 14, 14, 13, 14], 30)).toEqual({ days: [0, 0, 1, 1, 2], passDays: 3 });
    expect(schedule([12, 14], 15)).toEqual({ days: [0, 1], passDays: 2 });
    expect(schedule([45, 10], 30)).toEqual({ days: [0, 2], passDays: 3 }); // a long note takes two days
    // What was read today counts against today's time first; a day already full is left out, whatever it ran to.
    expect(schedule([14, 14, 13], 30, 12)).toEqual({ days: [0, 1, 1], passDays: 2 });
    expect(schedule([14], 30, 20)).toEqual({ days: [1], passDays: 2 });
    expect(schedule([12, 14], 30, 75)).toEqual({ days: [1, 1], passDays: 2 });
    expect(schedule([], 30, 12)).toEqual({ days: [], passDays: 1 });
  });

  it('pace: the doctor’s time over the notes’ time, from believable sittings only, bounded', () => {
    const bySlug = new Map(map.map((x) => [x.slug, x] as const));
    expect(paceOf([], bySlug, 'resident')).toBeNull();
    expect(paceOf([{ slug: 'fuo', date: 'x', readingSeconds: 18 * 60 }], bySlug, 'resident')).toBe(1.5);
    expect(paceOf([{ slug: 'fuo', date: 'x', readingSeconds: 60 }], bySlug, 'resident')).toBeNull(); // a skim
    expect(paceOf([{ slug: 'fuo', date: 'x', readingSeconds: 40 * 60 }], bySlug, 'resident')).toBe(1.6); // bounded
    expect(paceOf([{ slug: 'fuo', date: 'x', readingSeconds: 6 * 60 }, { slug: 'ie', date: 'x', readingSeconds: 7 * 60 }], bySlug, 'resident')).toBe(0.6);
  });

  it('day one: the taster is today’s topic, ready, with no pace verdict yet', () => {
    const p = plan(base);
    expect(p.status).toBe('ready');
    expect(p.current).toMatchObject({ slug: 'fuo', minutes: 12, noteMinutes: 12 });
    expect(p.onPace).toBeNull();
  });

  it('finishing everything due today makes today done, with the next topic for tomorrow; the next day it is ready', () => {
    // A 15-minute sitting on the 12-minute taster sets a 1.25 pace: ie becomes 18 minutes and no longer fits day 0.
    const finished = [{ slug: 'fuo', date: '2026-12-10', readingSeconds: 15 * 60 }];
    const p = plan({ ...base, finished });
    expect(p.status).toBe('doneToday');
    expect(p.current?.slug).toBe('ie');
    expect(p.current?.minutes).toBe(18); // 14 minutes at a 1.25 pace
    const tomorrow = plan({ ...base, finished, today: '2026-12-11' });
    expect(tomorrow.status).toBe('ready');
    expect(tomorrow.current?.slug).toBe('ie');
    expect(tomorrow).toMatchObject({ onPace: true, behind: 0 });
  });

  it('60 minutes a day, no reading times: today holds four topics and stays ready until all four are done', () => {
    const daily = { ...base, dailyMinutes: 60 };
    expect(plan(daily).queue.map((x) => x.day)).toEqual([0, 0, 0, 0, 1]);
    const asked: Array<{ slug: string; date: string; readingSeconds: null }> = [];
    for (const slug of ['fuo', 'ie', 'aki', 'cap']) {
      const p = plan({ ...daily, finished: asked });
      expect(p.status).toBe('ready');
      expect(p.current?.slug).toBe(slug);
      asked.push({ slug, date: '2026-12-10', readingSeconds: null });
    }
    const done = plan({ ...daily, finished: asked });
    expect(done.status).toBe('doneToday');
    expect(done.current?.slug).toBe('dka');
    // Day 2, after doing exactly what Today asked on day 1: on pace, nothing behind.
    const day2 = plan({ ...daily, finished: asked, today: '2026-12-11' });
    expect(day2).toMatchObject({ status: 'ready', onPace: true, behind: 0 });
    expect(day2.current?.slug).toBe('dka');
  });

  it('30 minutes a day, no reading times: two topics a day; doing only the taster leaves one behind the next day', () => {
    const only = [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }];
    expect(plan({ ...base, finished: only }).status).toBe('ready');
    const day2 = plan({ ...base, finished: only, today: '2026-12-11' });
    expect(day2).toMatchObject({ status: 'ready', onPace: false, behind: 1 });
    expect(day2.current?.slug).toBe('ie'); // the topic Today offers is the gap itself
    const caught = plan({ ...base, finished: [...only, { slug: 'ie', date: '2026-12-11', readingSeconds: null }], today: '2026-12-11' });
    expect(caught).toMatchObject({ status: 'ready', onPace: true, behind: 0 });
    expect(caught.current?.slug).toBe('aki'); // day 1's work is still due
  });

  it('a doctor ahead of the plan with nothing finished today is offered the next topic, not a done day', () => {
    const all = ['fuo', 'ie', 'aki'].map((slug) => ({ slug, date: '2026-12-10', readingSeconds: null }));
    const p = plan({ ...base, finished: all, today: '2026-12-11' });
    expect(p).toMatchObject({ status: 'ready', onPace: true });
    expect(p.current?.slug).toBe('cap');
  });

  it('is behind pace by the unread topics the first-day schedule placed before today', () => {
    const p = plan({ ...base, today: '2026-12-13' });
    expect(p.onPace).toBe(false);
    expect(p.behind).toBe(5);
    expect(p.finishedCount).toBe(0);
  });

  it('a doctor who is behind gets a catch-up plan: what is unread is laid again from today (D-46)', () => {
    // Three days in with nothing read, at 30 minutes a day: two topics today, two tomorrow, one the day after.
    const p = plan({ ...base, today: '2026-12-13' });
    expect(p.queue.map((x) => x.slot)).toEqual([0, 0, 1, 1, 2]); // the yardstick: laid once from the first day
    expect(p.queue.map((x) => x.day)).toEqual([3, 3, 4, 4, 5]); // the plan: laid from today
    expect(p).toMatchObject({ status: 'ready', behind: 5, dueLeft: 2, finishDay: 5 });
    // Today's two read: today is done, though three are still behind the first-day schedule.
    const two = ['fuo', 'ie'].map((slug) => ({ slug, date: '2026-12-13', readingSeconds: null }));
    const done = plan({ ...base, today: '2026-12-13', finished: two });
    expect(done).toMatchObject({ status: 'doneToday', behind: 3, onPace: false, dueLeft: 0, finishDay: 5 });
    expect(done.current?.slug).toBe('aki');
    expect(done.queue.map((x) => x.day)).toEqual([3, 3, 4, 4, 5]); // a read topic sits on the day it was read
    // Reading on into tomorrow's brings the end in.
    const three = plan({ ...base, today: '2026-12-13', finished: [...two, { slug: 'aki', date: '2026-12-13', readingSeconds: null }] });
    expect(three).toMatchObject({ status: 'doneToday', finishDay: 4 });
    expect(three.queue.map((x) => x.day)).toEqual([3, 3, 3, 4, 4]);
  });

  it('what was read today counts against today’s time: a topic that still fits is today’s, one that does not is tomorrow’s', () => {
    const one = [{ slug: 'fuo', date: '2026-12-13', readingSeconds: null }];
    // 12 of 30 minutes used: ie (14) still fits today.
    expect(plan({ ...base, today: '2026-12-13', finished: one })).toMatchObject({ status: 'ready', dueLeft: 1 });
    // 12 of 20 used: ie does not fit, so today is done and ie is tomorrow's.
    const tight = plan({ ...base, dailyMinutes: 20, today: '2026-12-13', finished: one });
    expect(tight).toMatchObject({ status: 'doneToday', dueLeft: 0 });
    expect(tight.queue.find((x) => x.slug === 'ie')?.day).toBe(4);
  });

  it('a note published on or after the day of its slot is never counted behind; the plan still lays it from today', () => {
    // Everything read on day one, then a new high-yield note is published nine days later: its slot is long past.
    const all = map.map((x) => ({ slug: x.slug, date: '2026-12-10', readingSeconds: null }));
    const late = { ...t('sepsis', 21, 1, true, 12), liveOn: '2026-12-19' };
    const p = plan({ ...base, topics: [...map, late], finished: all, today: '2026-12-20' });
    expect(p.queue.find((x) => x.slug === 'sepsis')).toMatchObject({ slot: 0, day: 10, done: false });
    expect(p).toMatchObject({ status: 'ready', onPace: true, behind: 0, dueLeft: 1 });
    expect(p.current?.slug).toBe('sepsis');
    // The same note, live before the plan started, is a gap.
    const early = plan({ ...base, topics: [...map, { ...late, liveOn: '2026-12-01' }], finished: all, today: '2026-12-20' });
    expect(early).toMatchObject({ onPace: false, behind: 1 });
  });

  it('a topic read on an earlier plan takes no day and no slot', () => {
    const p = plan({ ...base, start: '2026-12-10', finished: [{ slug: 'fuo', date: '2026-12-01', readingSeconds: null }] });
    expect(p.queue[0]).toMatchObject({ slug: 'fuo', done: true, day: -1, slot: -1 });
    expect(p.queue.slice(1).map((x) => x.slot)).toEqual([0, 0, 1, 1]);
  });

  it('nothing published is noTopics; everything finished is pathDone', () => {
    expect(plan({ ...base, topics: [] }).status).toBe('noTopics');
    const all = map.map((x) => ({ slug: x.slug, date: '2026-12-01', readingSeconds: null }));
    expect(plan({ ...base, finished: all }).status).toBe('pathDone');
  });

  it('a finish of a topic outside the live map (withdrawn) neither counts nor ends today', () => {
    const p = plan({ ...base, finished: [{ slug: 'gone', date: '2026-12-10', readingSeconds: null }] });
    expect(p.status).toBe('ready');
    expect(p.finishedCount).toBe(0);
  });
});
