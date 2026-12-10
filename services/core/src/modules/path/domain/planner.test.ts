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

  it('finishing today’s topic makes today done, with the next topic for tomorrow; the next day it is ready', () => {
    const finished = [{ slug: 'fuo', date: '2026-12-10', readingSeconds: 15 * 60 }];
    const p = plan({ ...base, finished });
    expect(p.status).toBe('doneToday');
    expect(p.current?.slug).toBe('ie');
    expect(p.current?.minutes).toBe(18); // 14 minutes at a 1.25 pace
    const tomorrow = plan({ ...base, finished, today: '2026-12-11' });
    expect(tomorrow.status).toBe('ready');
    expect(tomorrow.current?.slug).toBe('ie');
    expect(tomorrow.onPace).toBe(true);
  });

  it('is behind pace when fewer topics are finished than the schedule placed before today', () => {
    const p = plan({ ...base, today: '2026-12-13' });
    expect(p.onPace).toBe(false);
    expect(p.scheduledBeforeToday).toBe(5);
    expect(p.finishedCount).toBe(0);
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
