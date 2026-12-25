import type { BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { ShelfEntry } from './library';
import { finishBy, paceLine, pathPlanFrom, span, weeksOf } from './path-plan';
import { plan, type Finished } from './planner';
import { topicsOf } from '../service/plan-sources.service';

const topic = (slug: string, minutes = 20, highYield = true) => ({
  slug, title: `Topic ${slug}`, order: 1, highYield, segments: [{ segment: 'resident' as const, minutes }], version: 1,
  sections: ['One'], checks: 6, reviewedBy: 'Dr Rao, MD', reviewedAt: '2026-12-01T08:00:00.000Z', liveSince: '2026-11-20T08:00:00.000Z' as string | null,
});
const chapter = (number: number, part: string | null, ...topics: ReturnType<typeof topic>[]) => ({ number, title: `Chapter ${number}`, part, pages: { from: number, to: number + 6 }, topics });
// Plan order (high-yield, by chapter): fuo, cap, ie, aki, dka. The fixture reads 20-minute notes at 5 minutes a day, a
// topic every four days: with nothing read the yardstick finishes them on days 3, 7, 11, 15 and 19.
const map: BookToc = {
  book: { slug: 'harrisons-21e', title: "Harrison's", edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine' },
  chapters: [chapter(20, 'Cardinal manifestations', topic('fuo')), chapter(126, 'Infectious diseases', topic('cap')), chapter(128, 'Infectious diseases', topic('ie')), chapter(310, 'Kidney', topic('aki')), chapter(403, null, topic('dka'))],
};
const START = '2026-12-01';
const exam = { id: 'exit', name: 'Exit exam', date: '2027-05-15' };
const entry = (slug: string, e: Partial<ShelfEntry>): ShelfEntry => ({ slug, finishedAt: null, readFraction: null, place: null, placedAt: null, checksAnswered: 0, checksRight: 0, ...e });
const path = (today: string, finished: Finished[] = [], shelf: ShelfEntry[] = [], m: BookToc | null = map, start = START) => {
  const p = plan({ topics: topicsOf(m), tasterSlug: null, segment: 'resident', dailyMinutes: 5, start, today, finished });
  const week = Math.floor(Math.max(0, (Date.parse(today) - Date.parse(start)) / 86_400_000) / 7) + 1;
  const done = finished.map((f) => entry(f.slug, { finishedAt: new Date(`${f.date}T10:00:00Z`) }));
  return { p, out: pathPlanFrom({ plan: p, map: m, today, start, week, exam, dailyMinutes: 5 as never, shelf: [...done, ...shelf] }) };
};
const read = (slug: string, date: string): Finished => ({ slug, date, readingSeconds: null });
const rail = (o: ReturnType<typeof path>['out']) => o.weeks.map((w) => [w.week, w.when, `${w.read}/${w.total}`, w.notes.map((n) => `${n.slug}:${n.state}`).join(' ')]);

// What the Path's card and its weeks can never disagree on, over many plans (a seeded sweep: the same every run).
describe('the Path, over many plans', () => {
  it('counts the same topics in the card and the weeks, and never leaves an unread note in a week gone by', () => {
    let seed = 12345;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    const day = (n: number) => new Date(Date.parse(`${START}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
    let behind = 0;
    for (let run = 0; run < 1500; run += 1) {
      const chapters = Array.from({ length: int(0, 14) }, (_, c) => chapter(c + 1, rnd() < 0.5 ? null : `Part ${c % 3}`, ...Array.from({ length: int(1, 3) }, (_, k) => topic(`t${c}-${k}`, int(3, 60), rnd() < 0.5))));
      const m: BookToc = { ...map, chapters };
      const elapsed = rnd() < 0.15 ? 0 : int(0, 80);
      const finished: Finished[] = chapters.flatMap((c) => c.topics).filter(() => rnd() < rnd()).map((t) => read(t.slug, day(int(rnd() < 0.2 ? -20 : 0, elapsed))));
      const { p, out } = path(day(elapsed), finished, [], m);
      const where = `run ${run}, day ${elapsed}`;
      expect(out.weeks.reduce((n, w) => n + w.total, out.before), where).toBe(out.topicsTotal);
      expect(out.weeks.reduce((n, w) => n + w.read, out.before), where).toBe(out.topicsRead);
      // Every week lists what it counts; a week gone by holds only what was read in it; a week ahead only the unread.
      expect(out.weeks.every((w) => w.notes.length === w.total), where).toBe(true);
      expect(out.weeks.filter((w) => w.when === 'past').every((w) => w.read === w.total), where).toBe(true);
      expect(out.weeks.filter((w) => w.when === 'ahead').every((w) => w.read === 0 && w.total > 0), where).toBe(true);
      // The plan starts today: the next read is today's or, once today's time is used, tomorrow's; and it ends on the
      // day the card says.
      const unread = p.queue.filter((t) => !t.done);
      if (unread.length) {
        expect(unread[0]!.day - elapsed, where).toBe(p.status === 'doneToday' ? 1 : 0);
        expect(out.finishBy, where).toBe(day(p.finishDay!));
        expect(p.finishDay!, where).toBeGreaterThanOrEqual(unread.at(-1)!.day);
      } else expect(out.finishBy, where).toBeNull();
      expect(out.onPace, where).toBe(elapsed === 0 || !p.queue.length ? null : out.behind === 0);
      if (out.behind) behind += 1;
    }
    expect(behind).toBeGreaterThan(100);
  });
});

describe('the Path', () => {
  it('lays the whole plan by week from the day it started: this week, then the weeks ahead where the schedule puts each note', () => {
    const { out } = path('2026-12-01');
    expect(out).toMatchObject({ status: 'ready', date: '2026-12-01', week: 1, topicsRead: 0, topicsTotal: 5, percent: 0, onPace: null, behind: 0, before: 0 });
    expect(rail(out)).toEqual([
      [1, 'here', '0/2', 'fuo:today cap:new'],
      [2, 'ahead', '0/2', 'ie:new aki:new'],
      [3, 'ahead', '0/1', 'dka:new'],
    ]);
    expect(out.weeks.map((w) => [w.from, w.to])).toEqual([['2026-12-01', '2026-12-07'], ['2026-12-08', '2026-12-14'], ['2026-12-15', '2026-12-21']]);
    expect(out.weeks[0]!.notes[0]).toEqual({ slug: 'fuo', title: 'Topic fuo', chapter: { number: 20, title: 'Chapter 20' }, state: 'today', minutes: 20, minutesLeft: null, checks: 6, checksAnswered: 0, checksRight: 0, on: '2026-12-01', readOn: null });
    // Every unread note carries the day the plan lays it on (the rail's move marks); no day is set, so no week says so.
    expect(out.weeks.flatMap((w) => w.notes.map((n) => n.on))).toEqual(['2026-12-01', '2026-12-05', '2026-12-09', '2026-12-13', '2026-12-17']);
    expect(out.weeks.map((w) => w.set)).toEqual([null, null, null]);
  });

  it('a past week is what the doctor read in it; what is unread is laid again from today', () => {
    // Week 2 (8 to 14 Dec), day 8. Read fuo in week 1; cap was week 1's. From today: cap on day 8, ie on day 12, aki on
    // day 16 and dka on day 20 (both week 3).
    const { out } = path('2026-12-09', [read('fuo', '2026-12-03')], [entry('ie', { readFraction: 0.5, placedAt: new Date('2026-12-08T10:00:00Z') })]);
    expect(rail(out)).toEqual([
      [1, 'past', '1/1', 'fuo:read'],
      [2, 'here', '0/2', 'cap:today ie:continue'],
      [3, 'ahead', '0/2', 'aki:new dka:new'],
    ]);
    const here = out.weeks[1]!;
    expect(here.notes[1]).toMatchObject({ slug: 'ie', minutesLeft: 10 });
    // A read note has no planned day; a week's set days come from the settings, and never for a week gone by.
    expect([out.weeks[0]!.notes[0]!.on, here.notes[0]!.on]).toEqual([null, '2026-12-09']);
    // The day it was read is said, for Me's week; an unread one has none.
    expect([out.weeks[0]!.notes[0]!.readOn, here.notes[0]!.readOn]).toEqual(['2026-12-03', null]);
    const said = weeksOf({ plan: path('2026-12-09', [read('fuo', '2026-12-03')]).p, start: START, week: 2, shelf: [], setIn: (from, to) => `${from}..${to}` });
    expect(said.weeks.map((w) => w.set)).toEqual([null, '2026-12-08..2026-12-14', '2026-12-15..2026-12-21']);
    // On pace: the plan's first day asked nothing, fuo was read two days early, and cap's four days end today.
    expect(out).toMatchObject({ onPace: true, behind: 0, topicsRead: 1, percent: 20 });
    expect(out.line).toMatch(/^At 5 min a day you finish all 5 by /);
    // A day later cap is owed.
    const late = path('2026-12-10', [read('fuo', '2026-12-03')]).out;
    expect(late).toMatchObject({ onPace: false, behind: 1 });
    expect(late.line).toMatch(/^You are 1 topic behind the plan\. At 5 min a day you finish all 5 by /);
  });

  it('a doctor back after a gap gets a catch-up plan: the weeks that went unread are empty, and the whole path is laid from today in real weeks', () => {
    const { out } = path('2026-12-16');
    // Day 15 with nothing read: fuo today, cap on day 19 (week 3), ie and aki in week 4, dka in week 5.
    expect(rail(out)).toEqual([
      [1, 'past', '0/0', ''],
      [2, 'past', '0/0', ''],
      [3, 'here', '0/2', 'fuo:today cap:new'],
      [4, 'ahead', '0/2', 'ie:new aki:new'],
      [5, 'ahead', '0/1', 'dka:new'],
    ]);
    // Behind by the three topics the plan would have finished by yesterday (the fourth ends today); the reading ends
    // 20 days from today.
    expect(out).toMatchObject({ onPace: false, behind: 3, finishBy: '2027-01-04' });
    expect(out.line).toBe('You are 3 topics behind the plan. At 5 min a day you finish all 5 by Mon 4 Jan, about 4 months before your exit exam.');
  });

  it('a week that owed nothing is not a step: a doctor ahead of the plan is never told "nothing read"', () => {
    // All of weeks 1 and 2 read in week 1; opened in week 3, where dka is. Week 2 asked nothing more of them.
    const early = ['fuo', 'cap', 'ie', 'aki'].map((s, n) => read(s, `2026-12-0${n + 2}`));
    expect(rail(path('2026-12-16', early).out)).toEqual([
      [1, 'past', '4/4', 'fuo:read cap:read ie:read aki:read'],
      [3, 'here', '0/1', 'dka:today'],
    ]);
    // Read a week late, the same notes leave week 1 empty and owed.
    const late = ['fuo', 'cap', 'ie', 'aki'].map((s, n) => read(s, `2026-12-${10 + n}`));
    expect(rail(path('2026-12-16', late).out)).toEqual([
      [1, 'past', '0/0', ''],
      [2, 'past', '4/4', 'fuo:read cap:read ie:read aki:read'],
      [3, 'here', '0/1', 'dka:today'],
    ]);
  });

  it('reading ahead brings the plan in: the next notes move up to today', () => {
    // Day 2 of week 1 with both of week 1's notes read: ie (slot day 8) is today's, aki follows on day 6.
    const { out } = path('2026-12-03', [read('fuo', '2026-12-01'), read('cap', '2026-12-02')]);
    expect(rail(out)).toEqual([
      [1, 'here', '2/4', 'fuo:read cap:read ie:today aki:new'],
      [2, 'ahead', '0/1', 'dka:new'],
    ]);
    expect(out).toMatchObject({ onPace: true, behind: 0, finishBy: '2026-12-14' });
  });

  it('topics read on an earlier plan are read, and in no week of this one', () => {
    const { out } = path('2026-12-09', [read('fuo', '2026-11-20'), read('cap', '2026-12-08')]);
    expect(out).toMatchObject({ before: 1, topicsRead: 2, topicsTotal: 5 });
    expect(out.weeks.flatMap((w) => w.notes.map((n) => n.slug))).not.toContain('fuo');
    expect(out.weeks.reduce((n, w) => n + w.total, 0) + out.before).toBe(5);
  });

  it('counts the path by the part of the book, in book order, the chapters with no part last', () => {
    const { out } = path('2026-12-09', [read('fuo', '2026-12-03'), read('cap', '2026-12-08')]);
    expect(out.parts).toEqual([
      { title: 'Cardinal manifestations', read: 1, total: 1 },
      { title: 'Infectious diseases', read: 1, total: 2 },
      { title: 'Kidney', read: 0, total: 1 },
      { title: null, read: 0, total: 1 },
    ]);
  });

  it('every note read: each in the week it was read; no date to finish by, no line', () => {
    const all = ['fuo', 'cap', 'ie', 'aki', 'dka'].map((s, n) => read(s, `2026-12-0${n + 1}`));
    const { out } = path('2026-12-09', all);
    expect(out).toMatchObject({ status: 'pathDone', topicsRead: 5, percent: 100, finishBy: null, line: null });
    // This week holds nothing, so the rail ends at the week the last note was read, now and weeks later.
    expect(rail(out)).toEqual([[1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read']]);
    expect(rail(path('2026-12-23', all).out)).toEqual([[1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read']]);
  });

  it('a note published later does not reach back: the weeks with nothing to read stay off the rail, before and after it is read', () => {
    const all = ['fuo', 'cap', 'ie', 'aki', 'dka'].map((s, n) => read(s, `2026-12-0${n + 1}`));
    // A sixth note is first signed off on 29 Dec (week 5), four weeks after the doctor had read everything.
    const late = { ...topic('gbs'), reviewedAt: '2026-12-29T06:00:00.000Z', liveSince: '2026-12-29T06:00:00.000Z' };
    const grown: BookToc = { ...map, chapters: [...map.chapters, chapter(439, null, late)] };
    const grew = path('2026-12-30', all, [], grown).out;
    expect(rail(grew)).toEqual([
      [1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read'],
      [5, 'here', '0/1', 'gbs:today'],
    ]);
    // And it never makes a doctor who had read everything "behind".
    expect(grew).toMatchObject({ onPace: true, behind: 0 });
    expect(rail(path('2026-12-30', [...all, read('gbs', '2026-12-30')], [], grown).out)).toEqual([
      [1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read'],
      [5, 'here', '1/1', 'gbs:read'],
    ]);
    // The same note, there from the start and never read, is owed from the week the plan would have finished it: the
    // five read in week 1 are twenty days of reading, so the sixth ends on day 23, in week 4.
    const old: BookToc = { ...map, chapters: [...map.chapters, chapter(439, null, topic('gbs'))] };
    const unread = path('2026-12-30', all, [], old).out;
    expect(rail(unread).map((w) => `${w[0]} ${w[2]}`)).toEqual(['1 5/5', '4 0/0', '5 0/1']);
    expect(unread).toMatchObject({ onPace: false, behind: 1 });
    // A revision of a note the doctor is behind on changes nothing: the note has been there since its first sign-off.
    const revised: BookToc = { ...map, chapters: [...map.chapters, chapter(439, null, { ...topic('gbs'), reviewedAt: '2026-12-29T06:00:00.000Z' })] };
    expect(path('2026-12-30', all, [], revised).out).toMatchObject({ onPace: false, behind: 1 });
  });

  it('nothing published yet: no weeks, no parts, no line', () => {
    const { out } = path('2026-12-09', [], [], null);
    expect(out).toMatchObject({ status: 'noTopics', topicsTotal: 0, percent: 0, weeks: [], parts: [], line: null, finishBy: null });
  });

  it('the first mock is a milestone while it is still ahead', () => {
    expect(path('2026-12-09').out.firstMock).toBe('2026-12-27');
    expect(path('2026-12-28').out.firstMock).toBeNull();
  });
});

describe('when the reading ends', () => {
  const laid = (today: string, finished: Finished[] = []) => plan({ topics: topicsOf(map), tasterSlug: null, segment: 'resident', dailyMinutes: 5, start: START, today, finished });
  it('lays what is left from today at the daily time', () => {
    // Five 20-minute notes at 5 minutes a day: 20 days, so the last falls on the 20th day from today.
    expect(finishBy(laid('2026-12-01'), START)).toBe('2026-12-20');
    // Behind by a week with nothing read: the date moves out with the doctor.
    expect(finishBy(laid('2026-12-08'), START)).toBe('2026-12-27');
  });
  it('starts tomorrow once today is done', () => {
    const p = laid('2026-12-01', [read('fuo', '2026-12-01')]);
    expect(p.status).toBe('doneToday');
    expect(finishBy(p, START)).toBe('2026-12-17');
  });
});

describe("Rx's line on the pace", () => {
  const base = { dailyMinutes: 30, total: 5, today: '2026-12-09', exam: { name: 'Exit exam', date: '2027-05-15' }, behind: 0 };
  it('says the daily time, the day the reading ends and what that is ahead of', () => {
    expect(paceLine({ ...base, finishBy: '2026-12-21', firstMock: '2027-01-03' })).toBe('At 30 min a day you finish all 5 by Mon 21 Dec, 2 weeks before your first mock.');
    expect(paceLine({ ...base, finishBy: '2027-01-10', firstMock: '2027-01-03' })).toBe('At 30 min a day you finish all 5 by Sun 10 Jan, about 4 months before your exit exam.');
    expect(paceLine({ ...base, finishBy: '2027-05-15', firstMock: null })).toBe('At 30 min a day you finish all 5 by Sat 15 May, the day of your exit exam.');
    expect(paceLine({ ...base, exam: { name: 'NEET PG', date: '2027-03-01' }, finishBy: '2027-04-02', firstMock: null })).toBe('At 30 min a day you finish all 5 by Fri 2 Apr, after your NEET PG on Mon 1 Mar.');
  });
  it('names the gap first when the doctor is behind, and one topic as one', () => {
    expect(paceLine({ ...base, behind: 2, finishBy: '2026-12-23', firstMock: '2027-01-03' })).toBe('You are 2 topics behind the plan. At 30 min a day you finish all 5 by Wed 23 Dec, 11 days before your first mock.');
    expect(paceLine({ ...base, total: 2, finishBy: '2026-12-21', firstMock: null })).toMatch(/^At 30 min a day you finish both topics by Mon 21 Dec, /);
    expect(paceLine({ ...base, total: 1, finishBy: '2026-12-09', firstMock: '2026-12-12' })).toBe('At 30 min a day you finish your topic by Wed 9 Dec, 3 days before your first mock.');
  });

  it('with a day of other minutes before the finish, the daily time is not what gives the date: "With your new weeks"', () => {
    expect(paceLine({ ...base, weeks: true, finishBy: '2026-12-26', firstMock: '2026-12-27' })).toBe('With your new weeks you finish all 5 by Sat 26 Dec, the day before your first mock.');
    expect(paceLine({ ...base, weeks: true, behind: 1, finishBy: '2026-12-23', firstMock: '2027-01-03' })).toBe('You are 1 topic behind the plan. With your new weeks you finish all 5 by Wed 23 Dec, 11 days before your first mock.');
    // One day before is said as a doctor says it, with or without weeks.
    expect(paceLine({ ...base, finishBy: '2027-05-14', firstMock: null })).toBe('At 30 min a day you finish all 5 by Fri 14 May, the day before your exit exam.');
  });
  it('nothing left: no line', () => expect(paceLine({ ...base, finishBy: null, firstMock: null })).toBeNull());
  it('says a stretch of days as a doctor would, in digits', () => {
    expect([1, 2, 6, 7, 8, 10, 11, 13, 14, 17, 62, 63, 150].map(span)).toEqual(['1 day', '2 days', '6 days', '1 week', '1 week', '10 days', '11 days', '2 weeks', '2 weeks', '2 weeks', '9 weeks', 'about 2 months', 'about 5 months']);
  });
});
