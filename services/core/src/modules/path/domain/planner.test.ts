import { describe, expect, it } from 'vitest';
import { addDays } from '@skillrx/contracts';
import { noteMinutes, orderTopics, paceOf, plan, schedule, type Finished, type MapTopic } from './planner';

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

  it('the plan’s first day asks nothing: a doctor who reads only the taster on it is on pace the next morning (review 4 M3)', () => {
    const only = [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }];
    expect(plan({ ...base, finished: only }).status).toBe('ready');
    const day2 = plan({ ...base, finished: only, today: '2026-12-11' });
    expect(day2).toMatchObject({ status: 'ready', onPace: true, behind: 0, behindAt: [0] });
    expect(day2.current?.slug).toBe('ie');
    // Nothing read on the first day at all is no gap either.
    expect(plan({ ...base, today: '2026-12-11' })).toMatchObject({ onPace: true, behind: 0 });
  });

  it('30 minutes a day, no reading times: two topics a day; a missed day leaves its topics behind', () => {
    // The taster on the first day (12 minutes, read ahead), then nothing on the second: it asked two 14-minute
    // topics, and 12 minutes ahead pays for neither.
    const only = [{ slug: 'fuo', date: '2026-12-10', readingSeconds: null }];
    const day3 = plan({ ...base, finished: only, today: '2026-12-12' });
    expect(day3).toMatchObject({ status: 'ready', onPace: false, behind: 2, behindAt: [0, 2] });
    expect(day3.current?.slug).toBe('ie'); // the topic Today offers is the gap itself
    // Today's own two topics keep the count where it is; each one read beyond them takes one off.
    const more = (...slugs: string[]) => plan({ ...base, finished: [...only, ...slugs.map((slug) => ({ slug, date: '2026-12-12', readingSeconds: null }))], today: '2026-12-12' });
    expect(more('ie')).toMatchObject({ status: 'ready', onPace: false, behind: 2 });
    expect(more('ie', 'aki')).toMatchObject({ status: 'doneToday', onPace: false, behind: 2 });
    expect(more('ie', 'aki', 'cap')).toMatchObject({ status: 'doneToday', onPace: false, behind: 1 });
    expect(more('ie', 'aki', 'cap', 'dka')).toMatchObject({ status: 'pathDone', behind: 0 });
  });

  it('a doctor ahead of the plan with nothing finished today is offered the next topic, not a done day', () => {
    const all = ['fuo', 'ie', 'aki'].map((slug) => ({ slug, date: '2026-12-10', readingSeconds: null }));
    const p = plan({ ...base, finished: all, today: '2026-12-11' });
    expect(p).toMatchObject({ status: 'ready', onPace: true });
    expect(p.current?.slug).toBe('cap');
  });

  it('is behind pace by the unread topics the plan would have finished by yesterday, from the day after it began', () => {
    // The 10th asked nothing; the 11th and the 12th laid two topics each.
    const p = plan({ ...base, today: '2026-12-13' });
    expect(p.onPace).toBe(false);
    expect(p.behind).toBe(4);
    expect(p.finishedCount).toBe(0);
  });

  it('a doctor who is behind gets a catch-up plan: what is unread is laid again from today (D-46)', () => {
    // Three days in with nothing read, at 30 minutes a day: two topics today, two tomorrow, one the day after.
    const p = plan({ ...base, today: '2026-12-13' });
    expect(p.queue.map((x) => x.day)).toEqual([3, 3, 4, 4, 5]); // the plan: laid from today
    expect(p).toMatchObject({ status: 'ready', behind: 4, dueLeft: 2, finishDay: 5 });
    // Today's two read: today is done, though three are still behind the plan.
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

  it('a note published later asks nothing of the days before it; a day after it is there, it is behind', () => {
    // Everything read on day one, then a new high-yield note is first published nine days later.
    const all = map.map((x) => ({ slug: x.slug, date: '2026-12-10', readingSeconds: null }));
    const late = { ...t('sepsis', 21, 1, true, 12), liveOn: '2026-12-19' };
    const p = plan({ ...base, topics: [...map, late], finished: all, today: '2026-12-20' });
    // Asked of the doctor from the day after it was published: today. So it is today's, and nobody is behind.
    expect(p.queue.find((x) => x.slug === 'sepsis')).toMatchObject({ day: 10, done: false });
    expect(p).toMatchObject({ status: 'ready', onPace: true, behind: 0, dueLeft: 1 });
    expect(p.current?.slug).toBe('sepsis');
    // Left unread, it is a gap the next day.
    expect(plan({ ...base, topics: [...map, late], finished: all, today: '2026-12-21' })).toMatchObject({ onPace: false, behind: 1 });
    // The same note, there before the plan started and never read, has been a gap since the reading the doctor did
    // ran out: five topics are three days of reading.
    const early = (today: string) => plan({ ...base, topics: [...map, { ...late, liveOn: '2026-12-01' }], finished: all, today });
    expect(early('2026-12-12')).toMatchObject({ onPace: true, behind: 0 });
    expect(early('2026-12-14')).toMatchObject({ onPace: false, behind: 1 });
    expect(early('2026-12-20')).toMatchObject({ onPace: false, behind: 1 });
    // A date that cannot be read is a note that was always there, not a planner that never answers.
    expect(plan({ ...base, topics: [...map, { ...late, liveOn: 'soon' }], finished: all, today: '2026-12-20' })).toMatchObject({ onPace: false, behind: 1 });
  });

  it('a topic read on an earlier plan takes no day and is asked of no day', () => {
    const before = [{ slug: 'fuo', date: '2026-12-01', readingSeconds: null }];
    const p = plan({ ...base, start: '2026-12-10', finished: before });
    expect(p.queue[0]).toMatchObject({ slug: 'fuo', done: true, day: -1 });
    expect(p.queue.slice(1).map((x) => x.day)).toEqual([0, 0, 1, 1]);
    // Three days on with nothing more read: the four others are the gap, the old one is not.
    expect(plan({ ...base, finished: before, today: '2026-12-13' })).toMatchObject({ behind: 4, finishedCount: 1 });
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

describe('a doctor who does what Today asks every day', () => {
  // A small deterministic generator: the runs are the same every time.
  const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const START = '2026-01-01';
  const moment = (date: string, hour: number) => Date.parse(`${date}T00:00:00Z`) + hour * 3_600_000;
  /** A note first published on `liveOn` at `hour`. */
  const note = (slug: string, chapter: number, highYield: boolean, minutes: number, liveOn: string, hour = 6): MapTopic => ({ ...t(slug, chapter, 1, highYield, minutes), segments: [{ segment: 'resident', minutes }], liveOn, liveAt: moment(liveOn, hour) });
  /**
   * Each day the doctor looks at Today at the hours `looks(day)` gives and, each time, reads what it offers until it
   * says the day is done. `seconds`: how long a sitting on a note of so many minutes took (null: not timed). Returns
   * the count of topics behind each morning.
   */
  const follow = (notes: MapTopic[], daily: number, days: number, looks: (day: number) => number[], seconds: (minutes: number) => number | null = () => null): number[] => {
    const finished: Finished[] = [];
    const mornings: number[] = [];
    for (let d = 0; d < days; d += 1) {
      const today = addDays(START, d);
      const lay = (hour: number) => plan({ topics: notes.filter((n) => n.liveAt! <= moment(today, hour)), tasterSlug: null, segment: 'resident', dailyMinutes: daily, start: START, today, finished });
      mornings.push(lay(0).behind);
      for (const hour of looks(d)) {
        let p = lay(hour);
        for (let guard = 0; p.status === 'ready' && guard < 60; guard += 1) {
          finished.push({ slug: p.current!.slug, date: today, at: moment(today, hour) + finished.length, readingSeconds: seconds(p.current!.noteMinutes) });
          p = lay(hour);
        }
      }
    }
    return mornings;
  };
  const at8 = () => [8];
  /**
   * These runs are long and never wait on anything, and a test that never waits holds the worker: the runner cannot
   * hear from it, and past a minute it fails the whole run though every test passed (CI, PR 76). So each book ends
   * with a pause that lets the worker answer.
   */
  const breathe = () => new Promise<void>((resolve) => setImmediate(resolve));

  it('is never behind when twenty high-yield notes are published at once, ahead of everything in the order (review 1 H1)', () => {
    // Ten 15-minute notes there from the start, read one a day. On day 10 twenty high-yield notes go live: at 6:00,
    // before the day's reading, or at 20:00, after it.
    for (const hour of [6, 20]) {
      const notes = [...Array.from({ length: 10 }, (_, n) => note(`low${n}`, 100 + n, false, 15, '2025-12-20')), ...Array.from({ length: 20 }, (_, n) => note(`high${n}`, 1 + n, true, 15, addDays(START, 10), hour))];
      expect(follow(notes, 15, 45, at8).every((behind) => behind === 0)).toBe(true);
    }
  });

  // 200 books, in four tests so that none runs close to its time limit on a slow machine.
  it.each([[1, 50], [51, 100], [101, 150], [151, 200]])('is never behind, however the notes arrive: books %i to %i, notes published at any hour over forty days, at every daily time', async (from, to) => {
    for (let seed = from; seed <= to; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const notes = Array.from({ length: 5 + Math.floor(r() * 40) }, (_, k) =>
        note(`t${k}`, 1 + Math.floor(r() * 30), r() < 0.5, 5 + Math.floor(r() * 20), r() < 0.4 ? '2025-12-28' : addDays(START, Math.floor(r() * 40)), Math.floor(r() * 24)),
      );
      // One look a day, at any hour; or several, so a note can go live between two reads (review 3 H1).
      const hours = Array.from({ length: 70 }, () => [1 + Math.floor(r() * 7), 9 + Math.floor(r() * 6), 16 + Math.floor(r() * 8)]);
      expect(Math.max(...follow(notes, daily, 70, (d) => hours[d]!.slice(0, 1))), `book ${seed}, one look`).toBe(0);
      expect(Math.max(...follow(notes, daily, 70, (d) => hours[d]!)), `book ${seed}, three looks`).toBe(0);
      await breathe();
    }
  }, 60_000);

  it('is never behind, whatever their reading speed does: fast one week, slow the next (review 2 H2)', async () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const notes = Array.from({ length: 20 + Math.floor(r() * 40) }, (_, k) =>
        note(`t${k}`, 1 + Math.floor(r() * 30), r() < 0.5, 5 + Math.floor(r() * 10), r() < 0.5 ? '2025-12-28' : addDays(START, Math.floor(r() * 30)), Math.floor(r() * 24)),
      );
      // Every sitting is timed, at anything from half the note's time to twice it.
      const seconds = (minutes: number) => Math.round(minutes * 60 * (0.5 + r() * 1.5));
      expect(Math.max(...follow(notes, daily, 60, () => [8, 19], seconds)), `book ${seed}`).toBe(0);
      await breathe();
    }
    // The case from the review: 16-minute notes at 30 a day, read fast for a while (two a day), then slowly (one a day).
    const notes = Array.from({ length: 40 }, (_, n) => note(`t${n}`, 1 + n, true, 16, '2025-12-20'));
    let sittings = 0;
    const slowing = (minutes: number) => minutes * 60 * ((sittings += 1) <= 12 ? 0.9 : 1.6);
    expect(follow(notes, 30, 30, at8, slowing).every((behind) => behind === 0)).toBe(true);
  }, 60_000);

  it('a note that goes live between two reads never makes the day short (review 3 H1)', () => {
    // 30 minutes a day. At 9:00 the doctor reads a 10-minute note; at noon a 25-minute note goes live ahead of the
    // 20-minute one they would have read next; at 13:00 Today says the day is done. The same every four days.
    const notes = Array.from({ length: 8 }, (_, k) => [note(`a${k}`, 100 + 3 * k, false, 10, '2025-12-20'), note(`b${k}`, 101 + 3 * k, false, 20, '2025-12-20'), note(`n${k}`, 1 + k, true, 25, addDays(START, 4 * k), 12)]).flat();
    expect(follow(notes, 30, 40, () => [9, 13]).every((behind) => behind === 0)).toBe(true);
  });

  it('is never behind with notes longer than the daily time, read over the days Today says they take (review 4 M4)', async () => {
    for (let seed = 1; seed <= 100; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const notes = Array.from({ length: 5 + Math.floor(r() * 30) }, (_, k) =>
        note(`t${k}`, 1 + Math.floor(r() * 30), r() < 0.5, 5 + Math.floor(r() * (k % 3 ? 20 : 70)), r() < 0.4 ? '2025-12-28' : addDays(START, Math.floor(r() * 30)), Math.floor(r() * 24)),
      );
      const finished: Finished[] = [];
      /** The days spent so far on each long note. */
      const daysOn = new Map<string, number>();
      for (let d = 0; d < 60; d += 1) {
        const today = addDays(START, d);
        const hour = 1 + Math.floor(r() * 22);
        const lay = () => plan({ topics: notes.filter((n) => n.liveAt! <= moment(today, hour)), tasterSlug: null, segment: 'resident', dailyMinutes: daily, start: START, today, finished });
        expect(plan({ topics: notes.filter((n) => n.liveAt! <= moment(today, 0)), tasterSlug: null, segment: 'resident', dailyMinutes: daily, start: START, today, finished }).behind, `book ${seed}, day ${d}`).toBe(0);
        for (let p = lay(), guard = 0; p.status === 'ready' && guard < 60; p = lay(), guard += 1) {
          const c = p.current!;
          if (c.minutes > daily) {
            // A day's time of the note Today shows; it is finished on the last of the days Today says it takes.
            const spent = (daysOn.get(c.slug) ?? 0) + 1;
            daysOn.set(c.slug, spent);
            if (spent < Math.ceil(c.minutes / daily)) break;
          }
          finished.push({ slug: c.slug, date: today, at: moment(today, hour) + finished.length, readingSeconds: null });
          if (c.minutes > daily) break;
        }
      }
      await breathe();
    }
  }, 60_000);

  it('is never behind reading by the clock at the notes’ own speed, a note left half read carried to the next day (review 4 H1)', async () => {
    // The doctor reads for exactly the daily time, always the note Today offers, and stops where the time runs out.
    // The app times a note only when it was read in one sitting from its start, so a note read in two is not timed.
    const clock = (notes: MapTopic[], daily: number, days: number): number[] => {
      const finished: Finished[] = [];
      const read = new Map<string, number>();
      const mornings: number[] = [];
      for (let d = 0; d < days; d += 1) {
        const today = addDays(START, d);
        const lay = () => plan({ topics: notes, tasterSlug: null, segment: 'resident', dailyMinutes: daily, start: START, today, finished });
        mornings.push(lay().behind);
        for (let left = daily, guard = 0; left > 0 && guard < 60; guard += 1) {
          const c = lay().current;
          if (!c) break;
          const sofar = read.get(c.slug) ?? 0;
          const rest = c.noteMinutes - sofar;
          if (rest > left) {
            read.set(c.slug, sofar + left);
            break;
          }
          left -= rest;
          finished.push({ slug: c.slug, date: today, at: moment(today, 8) + finished.length, readingSeconds: sofar === 0 ? c.noteMinutes * 60 : null });
        }
      }
      return mornings;
    };
    for (let seed = 1; seed <= 60; seed += 1) {
      const r = rng(seed);
      const daily = [15, 30, 45, 60][Math.floor(r() * 4)]!;
      const notes = Array.from({ length: 60 }, (_, k) => note(`t${k}`, 1 + k, r() < 0.3, 6 + Math.floor(r() * 9), '2025-12-20'));
      expect(Math.max(...clock(notes, daily, 40)), `book ${seed}`).toBe(0);
      await breathe();
    }
    // Notes longer than the daily time, too: 50-minute notes at 30 minutes a day.
    expect(Math.max(...clock(Array.from({ length: 40 }, (_, k) => note(`t${k}`, 1 + k, false, 50, '2025-12-20')), 30, 21))).toBe(0);
  }, 60_000);

  it('reading one new note does not forgive the days missed (review 2 H1)', () => {
    const notes = Array.from({ length: 30 }, (_, n) => note(`t${n}`, 10 + n, false, 15, '2025-12-20'));
    const fresh = note('fresh', 1, true, 15, addDays(START, 20));
    const on = (day: number, finished: Finished[]) => plan({ topics: [...notes, fresh], tasterSlug: null, segment: 'resident', dailyMinutes: 15, start: START, today: addDays(START, day), finished });
    const read = [{ slug: 'fresh', date: addDays(START, 20), at: moment(addDays(START, 20), 8), readingSeconds: null }];
    // Nineteen days asked a note each (the first day asks nothing).
    expect(on(20, []).behind).toBe(19);
    expect(on(20, read).behind).toBe(19); // it was today's reading
    expect(on(21, read).behind).toBe(19); // and the next morning nothing is forgiven
    expect(on(21, []).behind).toBe(20);
  });

  it('reading ahead buys the days it covers, and no more', () => {
    const notes = Array.from({ length: 12 }, (_, n) => note(`t${n}`, 1 + n, true, 15, '2025-12-20'));
    // Ten notes on the first day, which asks nothing, at 30 minutes a day: five days of reading ahead.
    const finished = notes.slice(0, 10).map((n, k) => ({ slug: n.slug, date: START, at: moment(START, 8) + k, readingSeconds: null }));
    const on = (day: number) => plan({ topics: notes, tasterSlug: null, segment: 'resident', dailyMinutes: 30, start: START, today: addDays(START, day), finished });
    expect(on(6)).toMatchObject({ onPace: true, behind: 0 });
    expect(on(7)).toMatchObject({ onPace: false, behind: 2 });
  });

  it('and a doctor who misses days is behind by what those days held', () => {
    const notes = Array.from({ length: 30 }, (_, n) => note(`t${n}`, 1 + n, true, 15, '2025-12-20'));
    // Reads one a day for five days, then nothing for four. The first day asked nothing, so its note was read ahead
    // and pays for the first missed day: on day 9 three are owed.
    const finished = Array.from({ length: 5 }, (_, n) => ({ slug: `t${n}`, date: addDays(START, n), readingSeconds: null }));
    expect(plan({ topics: notes, tasterSlug: null, segment: 'resident', dailyMinutes: 15, start: START, today: addDays(START, 9), finished })).toMatchObject({ behind: 3, onPace: false });
  });
});
