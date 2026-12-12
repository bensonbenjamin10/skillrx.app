import type { BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { ShelfEntry } from './library';
import { finishBy, paceLine, pathPlanFrom, span } from './path-plan';
import { plan, type Finished } from './planner';
import { todayFrom } from './today';
import { topicsOf } from '../service/plan-sources.service';

const topic = (slug: string, minutes = 20, highYield = true) => ({
  slug, title: `Topic ${slug}`, order: 1, highYield, segments: [{ segment: 'resident' as const, minutes }], version: 1,
  sections: ['One'], checks: 6, reviewedBy: 'Dr Rao, MD', reviewedAt: '2026-12-01T08:00:00.000Z',
});
const chapter = (number: number, part: string | null, ...topics: ReturnType<typeof topic>[]) => ({ number, title: `Chapter ${number}`, part, pages: { from: number, to: number + 6 }, topics });
// Plan order (high-yield, by chapter): fuo, cap, ie, aki, dka. At 20 minutes each and 30 a day, one topic a day... so
// the fixture uses 5 minutes a day against 20-minute notes: a topic every four days (days 0, 4, 8, 12, 16).
const map: BookToc = {
  book: { slug: 'harrisons-21e', title: "Harrison's", edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine' },
  chapters: [chapter(20, 'Cardinal manifestations', topic('fuo')), chapter(126, 'Infectious diseases', topic('cap')), chapter(128, 'Infectious diseases', topic('ie')), chapter(310, 'Kidney', topic('aki')), chapter(403, null, topic('dka'))],
};
const START = '2026-12-01';
const exam = { id: 'exit', name: 'Exit exam', date: '2027-05-15' };
const entry = (slug: string, e: Partial<ShelfEntry>): ShelfEntry => ({ slug, finishedAt: null, readFraction: null, placedAt: null, checksAnswered: 0, checksRight: 0, ...e });
const path = (today: string, finished: Finished[] = [], shelf: ShelfEntry[] = [], m: BookToc | null = map, start = START) => {
  const p = plan({ topics: topicsOf(m), tasterSlug: null, segment: 'resident', dailyMinutes: 5, start, today, finished });
  const week = Math.floor(Math.max(0, (Date.parse(today) - Date.parse(start)) / 86_400_000) / 7) + 1;
  const finishedOn = new Map(finished.map((f) => [f.slug, f.date] as const));
  const done = finished.map((f) => entry(f.slug, { finishedAt: new Date(`${f.date}T10:00:00Z`) }));
  const out = pathPlanFrom({ plan: p, map: m, today, start, week, exam, dailyMinutes: 5 as never, finishedOn, shelf: [...done, ...shelf] });
  const today_ = todayFrom({ plan: p, tasterSlug: null, today, start, exam, dailyMinutes: 5 as never, activeDates: new Set(), reminder: null, firstDay: !finished.length, finishedOn });
  return { out, today: today_ };
};
const read = (slug: string, date: string): Finished => ({ slug, date, readingSeconds: null });
const rail = (o: ReturnType<typeof path>['out']) => o.weeks.map((w) => [w.week, w.when, `${w.read}/${w.total}`, `${w.notes.map((n) => `${n.slug}:${n.state}`).join(' ')}${w.earlier ? ` +${w.earlier}` : ''}`]);

// What the Path's card and its weeks can never disagree on, over many plans (a seeded sweep: the same every run).
describe('the Path, over many plans', () => {
  it('counts the same topics in the card and the weeks, and leftovers always mean behind', () => {
    let seed = 12345;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    const day = (n: number) => new Date(Date.parse(`${START}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
    let leftovers = 0;
    for (let run = 0; run < 1500; run += 1) {
      const chapters = Array.from({ length: int(0, 14) }, (_, c) => chapter(c + 1, rnd() < 0.5 ? null : `Part ${c % 3}`, ...Array.from({ length: int(1, 3) }, (_, k) => topic(`t${c}-${k}`, int(3, 60), rnd() < 0.5))));
      const m: BookToc = { ...map, chapters };
      const elapsed = rnd() < 0.15 ? 0 : int(0, 80);
      const finished: Finished[] = chapters.flatMap((c) => c.topics).filter(() => rnd() < rnd()).map((t) => read(t.slug, day(int(rnd() < 0.2 ? -20 : 0, elapsed))));
      const { out } = path(day(elapsed), finished, [], m);
      const here = out.weeks.find((w) => w.when === 'here');
      const where = `run ${run}, day ${elapsed}`;
      expect(out.weeks.reduce((n, w) => n + w.total, out.before), where).toBe(out.topicsTotal);
      expect(out.weeks.reduce((n, w) => n + w.read, out.before), where).toBe(out.topicsRead);
      expect(out.weeks.every((w) => w.earlier === (w.when === 'here' ? w.total - w.notes.length : 0)), where).toBe(true);
      if (here?.earlier) {
        leftovers += 1;
        // The leftovers and the next read were all placed before this week: at least that many behind, never "on pace".
        expect([out.onPace, out.behind > here.earlier], where).toEqual([false, true]);
      }
      if (elapsed === 0) expect([out.onPace, out.behind, here?.earlier ?? 0], where).toEqual([null, 0, 0]);
    }
    expect(leftovers).toBeGreaterThan(100);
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
    expect(out.weeks[0]!.notes[0]).toEqual({ slug: 'fuo', title: 'Topic fuo', chapter: { number: 20, title: 'Chapter 20' }, state: 'today', minutes: 20, minutesLeft: null, checks: 6, checksAnswered: 0, checksRight: 0 });
  });

  it('a past week is what the doctor read in it; this week is the set Today counts, leftovers included', () => {
    // Week 2 (8 to 14 Dec). Read fuo in week 1; cap (week 1's) is left over; ie and aki are week 2's.
    const { out, today } = path('2026-12-09', [read('fuo', '2026-12-03')], [entry('ie', { readFraction: 0.5, placedAt: new Date('2026-12-08T10:00:00Z') })]);
    expect(rail(out)).toEqual([
      [1, 'past', '1/1', 'fuo:read'],
      [2, 'here', '0/3', 'cap:today ie:continue aki:new'],
      [3, 'ahead', '0/1', 'dka:new'],
    ]);
    const here = out.weeks[1]!;
    expect({ done: here.read, total: here.total }).toEqual(today.progress.thisWeek);
    expect(here.notes[1]).toMatchObject({ slug: 'ie', minutesLeft: 10 });
    expect(out).toMatchObject({ onPace: false, behind: 1, topicsRead: 1, percent: 20 });
    expect(out.line).toMatch(/^You are 1 topic behind the plan\. At 5 min a day you finish all 5 by /);
  });

  it('a doctor back after a gap: the weeks that went unread are empty, and this week lists the next read and its own notes, the leftovers counted', () => {
    const { out, today } = path('2026-12-16');
    // Week 3 holds dka; fuo is the next read; cap, ie and aki are leftovers: counted, as on Today, not listed.
    expect(rail(out)).toEqual([
      [1, 'past', '0/0', ''],
      [2, 'past', '0/0', ''],
      [3, 'here', '0/5', 'fuo:today dka:new +3'],
    ]);
    expect({ done: out.weeks[2]!.read, total: out.weeks[2]!.total }).toEqual(today.progress.thisWeek);
    expect(out.weeks[2]!.earlier).toBe(today.progress.earlier);
    expect(out.weeks.slice(0, 2).map((w) => w.earlier)).toEqual([0, 0]);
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

  it('the next unread note is this week, as Today counts it, even when the schedule has it ahead', () => {
    // Day 2 of week 1 with both of week 1's notes read: ie (scheduled day 8, week 2) is the next read.
    const { out, today } = path('2026-12-03', [read('fuo', '2026-12-01'), read('cap', '2026-12-02')]);
    expect(rail(out)).toEqual([
      [1, 'here', '2/3', 'fuo:read cap:read ie:today'],
      [2, 'ahead', '0/1', 'aki:new'],
      [3, 'ahead', '0/1', 'dka:new'],
    ]);
    expect({ done: out.weeks[0]!.read, total: out.weeks[0]!.total }).toEqual(today.progress.thisWeek);
    expect(out.onPace).toBe(true);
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

  it('every note read: each in the week it was read, or in this week when the plan had it here; no date to finish by, no line', () => {
    const all = ['fuo', 'cap', 'ie', 'aki', 'dka'].map((s, n) => read(s, `2026-12-0${n + 1}`));
    const { out } = path('2026-12-09', all);
    expect(out).toMatchObject({ status: 'pathDone', topicsRead: 5, percent: 100, finishBy: null, line: null });
    // ie and aki were read early: the plan has them in week 2, so they are this week's, read (as Today counts them).
    expect(rail(out)).toEqual([[1, 'past', '3/3', 'fuo:read cap:read dka:read'], [2, 'here', '2/2', 'ie:read aki:read']]);
    // Weeks later there is nothing new to say: the rail ends at the week the last note was read.
    expect(rail(path('2026-12-23', all).out)).toEqual([[1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read']]);
  });

  it('a note published later does not reach back: the weeks with nothing to read stay off the rail, before and after it is read', () => {
    const all = ['fuo', 'cap', 'ie', 'aki', 'dka'].map((s, n) => read(s, `2026-12-0${n + 1}`));
    // A sixth note is signed off on 29 Dec (week 5); the schedule, laid again from 1 Dec, puts it in week 3.
    const late = { ...topic('gbs'), reviewedAt: '2026-12-29T06:00:00.000Z' };
    const grown: BookToc = { ...map, chapters: [...map.chapters, chapter(439, null, late)] };
    expect(rail(path('2026-12-30', all, [], grown).out)).toEqual([
      [1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read'],
      [5, 'here', '0/1', 'gbs:today'],
    ]);
    expect(rail(path('2026-12-30', [...all, read('gbs', '2026-12-30')], [], grown).out)).toEqual([
      [1, 'past', '5/5', 'fuo:read cap:read ie:read aki:read dka:read'],
      [5, 'here', '1/1', 'gbs:read'],
    ]);
    // The same note, there from the start and never read, is owed in the weeks it went unread.
    const old: BookToc = { ...map, chapters: [...map.chapters, chapter(439, null, topic('gbs'))] };
    expect(rail(path('2026-12-30', all, [], old).out).map((w) => `${w[0]} ${w[2]}`)).toEqual(['1 5/5', '3 0/0', '4 0/0', '5 0/1']);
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
    expect(finishBy(laid('2026-12-01'), '2026-12-01', 5)).toBe('2026-12-20');
    // Behind by a week with nothing read: the date moves out with the doctor.
    expect(finishBy(laid('2026-12-08'), '2026-12-08', 5)).toBe('2026-12-27');
  });
  it('starts tomorrow once today is done', () => {
    const p = laid('2026-12-01', [read('fuo', '2026-12-01')]);
    expect(p.status).toBe('doneToday');
    expect(finishBy(p, '2026-12-01', 5)).toBe('2026-12-17');
  });
});

describe("Rx's line on the pace", () => {
  const base = { dailyMinutes: 30, total: 5, today: '2026-12-09', exam: { name: 'Exit exam', date: '2027-05-15' }, behind: 0 };
  it('says the daily time, the day the reading ends and what that is ahead of', () => {
    expect(paceLine({ ...base, finishBy: '2026-12-21', firstMock: '2027-01-03' })).toBe('At 30 min a day you finish all 5 by 21 Dec, two weeks before your first mock.');
    expect(paceLine({ ...base, finishBy: '2027-01-10', firstMock: '2027-01-03' })).toBe('At 30 min a day you finish all 5 by 10 Jan 2027, about four months before your exit exam.');
    expect(paceLine({ ...base, finishBy: '2027-05-15', firstMock: null })).toBe('At 30 min a day you finish all 5 by 15 May 2027, the day of your exit exam.');
    expect(paceLine({ ...base, exam: { name: 'NEET PG', date: '2027-03-01' }, finishBy: '2027-04-02', firstMock: null })).toBe('At 30 min a day you finish all 5 by 2 Apr 2027, after your NEET PG on 1 Mar 2027.');
  });
  it('names the gap first when the doctor is behind, and one topic as one', () => {
    expect(paceLine({ ...base, behind: 2, finishBy: '2026-12-23', firstMock: '2027-01-03' })).toBe('You are 2 topics behind the plan. At 30 min a day you finish all 5 by 23 Dec, 11 days before your first mock.');
    expect(paceLine({ ...base, total: 2, finishBy: '2026-12-21', firstMock: null })).toMatch(/^At 30 min a day you finish both topics by 21 Dec, /);
    expect(paceLine({ ...base, total: 1, finishBy: '2026-12-09', firstMock: '2026-12-12' })).toBe('At 30 min a day you finish your topic by 9 Dec, three days before your first mock.');
  });
  it('nothing left: no line', () => expect(paceLine({ ...base, finishBy: null, firstMock: null })).toBeNull());
  it('says a stretch of days as a doctor would', () => {
    expect([1, 2, 6, 7, 8, 10, 11, 13, 14, 17, 62, 63, 150].map(span)).toEqual(['a day', 'two days', 'six days', 'a week', 'a week', 'ten days', '11 days', 'two weeks', 'two weeks', 'two weeks', 'nine weeks', 'about two months', 'about five months']);
  });
});
