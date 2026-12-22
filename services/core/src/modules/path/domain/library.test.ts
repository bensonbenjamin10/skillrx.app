import type { BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { libraryFrom, minutesLeftAt, type ShelfEntry } from './library';
import { plan } from './planner';
import { topicsOf } from '../service/plan-sources.service';

const topic = (slug: string, order = 1, highYield = true) => ({
  slug, title: `Topic ${slug}`, order, highYield, segments: [{ segment: 'resident' as const, minutes: 12 }], version: 1,
  sections: ['One', 'Two'], checks: 6, reviewedBy: 'Dr Rao, MD', reviewedAt: '2026-12-12T08:00:00.000Z', liveSince: '2026-11-20T08:00:00.000Z',
});
const chapter = (number: number, part: string | null, ...topics: ReturnType<typeof topic>[]) => ({ number, title: `Chapter ${number}`, part, pages: { from: number * 8, to: number * 8 + 6 }, topics });
const map: BookToc = {
  book: { slug: 'harrisons-21e', title: "Harrison's Principles of Internal Medicine", edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine' },
  chapters: [chapter(310, 'Kidney', topic('aki')), chapter(20, 'Cardinal manifestations', topic('fuo')), chapter(128, 'Infectious diseases', topic('ie')), chapter(126, 'Infectious diseases', topic('cap'))],
};
const subject = { id: 'general-medicine', name: 'General Medicine', textbook: "Harrison's 21e" };
const laid = (m: BookToc | null, finished: Array<{ slug: string; date: string; readingSeconds: number | null }> = [], today = '2026-12-12') =>
  plan({ topics: topicsOf(m), tasterSlug: 'fuo', segment: 'resident', dailyMinutes: 30, start: '2026-12-10', today, finished });
const entry = (slug: string, e: Partial<ShelfEntry>): ShelfEntry => ({ slug, finishedAt: null, readFraction: null, place: null, placedAt: null, checksAnswered: 0, checksRight: 0, ...e });
const lib = (shelf: ShelfEntry[] = [], finished: Parameters<typeof laid>[1] = [], own = true, today?: string) =>
  libraryFrom({ subject, own, map, plan: laid(map, finished, today), shelf, elsewhere: null });
const states = (l: ReturnType<typeof lib>) => Object.fromEntries(l.parts.flatMap((p) => p.notes).map((n) => [n.slug, n.state]));

describe('the Library', () => {
  it('lists the book by its parts in book order, each note with its chapter, pages, minutes, checks, sections and reviewer', () => {
    const l = lib();
    expect(l).toMatchObject({ own: true, book: { slug: 'harrisons-21e', shortLabel: 'H21' }, notes: 4, read: 0, continue: null, elsewhere: null });
    expect(l.parts.map((p) => [p.title, p.notes.map((n) => n.slug)])).toEqual([['Cardinal manifestations', ['fuo']], ['Infectious diseases', ['cap', 'ie']], ['Kidney', ['aki']]]);
    expect(l.parts[1]!.notes[0]).toEqual({
      slug: 'cap', title: 'Topic cap', chapter: { number: 126, title: 'Chapter 126', pages: { from: 1008, to: 1014 } }, state: 'new', minutes: 12, minutesLeft: null, planWeek: 1,
      checks: 6, checksAnswered: 0, checksRight: 0, sections: ['One', 'Two'], reviewedBy: 'Dr Rao, MD', reviewedAt: '2026-12-12T08:00:00.000Z',
    });
  });
  it('one wording for where the doctor stands: read, today, continue, new', () => {
    const at = new Date('2026-12-11T10:00:00Z');
    const l = lib([entry('fuo', { finishedAt: at, readFraction: 0.9, checksAnswered: 5, checksRight: 4 }), entry('aki', { readFraction: 0.5, placedAt: at })], [{ slug: 'fuo', date: '2026-12-11', readingSeconds: 720 }]);
    expect(states(l)).toEqual({ fuo: 'read', cap: 'today', ie: 'new', aki: 'continue' });
    expect(l).toMatchObject({ read: 1, continue: 'aki' });
    expect(l.parts.map((p) => p.read)).toEqual([1, 0, 0]);
    const notes = Object.fromEntries(l.parts.flatMap((p) => p.notes).map((n) => [n.slug, n]));
    expect(notes.fuo).toMatchObject({ checks: 6, checksAnswered: 5, checksRight: 4, minutesLeft: null, planWeek: null });
    expect(notes.aki).toMatchObject({ minutes: 12, minutesLeft: 6 });
  });
  it('a part-read note that is today’s topic is today, and still says how much is left', () => {
    const l = lib([entry('fuo', { readFraction: 0.25, placedAt: new Date('2026-12-12T07:00:00Z') })]);
    expect(l.parts[0]!.notes[0]).toMatchObject({ slug: 'fuo', state: 'today', minutesLeft: 9 });
    expect(l.continue).toBe('fuo');
  });
  it('Continue reading is the part-read note opened last; a finished one never is', () => {
    const l = lib([
      entry('aki', { readFraction: 0.5, placedAt: new Date('2026-12-10T10:00:00Z') }),
      entry('ie', { readFraction: 0.2, placedAt: new Date('2026-12-11T10:00:00Z') }),
      entry('cap', { finishedAt: new Date('2026-12-12T10:00:00Z'), readFraction: 0.9, placedAt: new Date('2026-12-12T10:00:00Z') }),
    ]);
    expect(l.continue).toBe('ie');
  });
  it('another subject’s book is never today’s, and a day already done offers no today', () => {
    expect(Object.values(states(lib([], [], false)))).not.toContain('today');
    expect(lib([], [], false).parts.flatMap((p) => p.notes).every((n) => n.planWeek === null)).toBe(true);
    const done = libraryFrom({ subject, own: true, map, plan: laid(map, [{ slug: 'fuo', date: '2026-12-10', readingSeconds: 700 }, { slug: 'cap', date: '2026-12-10', readingSeconds: 700 }], '2026-12-10'), shelf: [], elsewhere: null });
    expect(Object.values(states(done))).not.toContain('today');
  });
  it('checks: right is never more than answered, and neither more than the note holds now', () => {
    const at = new Date('2026-12-11T10:00:00Z');
    const of = (e: Partial<ShelfEntry>) => lib([entry('fuo', { finishedAt: at, readFraction: 0.9, ...e })]).parts[0]!.notes[0]!;
    expect(of({})).toMatchObject({ checks: 6, checksAnswered: 0, checksRight: 0 });
    expect(of({ checksAnswered: 2, checksRight: 2 })).toMatchObject({ checksAnswered: 2, checksRight: 2 });
    expect(of({ checksAnswered: 9, checksRight: 8 })).toMatchObject({ checksAnswered: 6, checksRight: 6 });
    expect(of({ checksAnswered: 1, checksRight: 3 })).toMatchObject({ checksAnswered: 1, checksRight: 1 });
  });
  it('a note the doctor is behind on is laid from today, never in a week already past', () => {
    const weeks = (today: string) => Object.fromEntries(lib([], [], true, today).parts.flatMap((p) => p.notes).map((n) => [n.slug, n.planWeek]));
    expect(weeks('2026-12-12')).toEqual({ fuo: 1, cap: 1, ie: 1, aki: 1 });
    // Day 16 (week 3) with nothing read: two today, two tomorrow.
    expect(weeks('2026-12-26')).toEqual({ fuo: 3, cap: 3, ie: 3, aki: 3 });
  });
  it('an unread note’s week is the one the plan lays it in from today, as the Path lists it', () => {
    // Day 2 with nothing read: four 12-minute notes at 5 minutes a day fall on days 2, 5, 8 and 11.
    const slow = (finished: NonNullable<Parameters<typeof laid>[1]>) => plan({ topics: topicsOf(map), tasterSlug: 'fuo', segment: 'resident', dailyMinutes: 5, start: '2026-12-10', today: '2026-12-12', finished });
    const weeks = (finished: NonNullable<Parameters<typeof laid>[1]>) =>
      Object.fromEntries(libraryFrom({ subject, own: true, map, plan: slow(finished), shelf: [], elsewhere: null }).parts.flatMap((p) => p.notes).map((n) => [n.slug, n.planWeek]));
    expect(weeks([])).toEqual({ fuo: 1, cap: 1, ie: 2, aki: 2 });
    // Three read yesterday: the last one moves up to today.
    const done = ['fuo', 'cap', 'ie'].map((slug) => ({ slug, date: '2026-12-11', readingSeconds: null }));
    expect(weeks(done).aki).toBe(1);
  });
  it('chapters with no part set make one untitled group, last', () => {
    const m: BookToc = { ...map, chapters: [chapter(5, null, topic('a')), chapter(20, 'Cardinal manifestations', topic('fuo')), chapter(400, null, topic('z'))] };
    const l = libraryFrom({ subject, own: true, map: m, plan: laid(m), shelf: [], elsewhere: null });
    expect(l.parts.map((p) => [p.title, p.notes.map((n) => n.slug)])).toEqual([['Cardinal manifestations', ['fuo']], [null, ['a', 'z']]]);
  });
  it('nothing published for the subject: an empty Library that names where there are notes meanwhile', () => {
    const elsewhere = { id: 'general-medicine', name: 'General Medicine', notes: 5 };
    const l = libraryFrom({ subject: { id: 'obgyn', name: 'Obstetrics & Gynaecology', textbook: 'Williams Obstetrics 26e' }, own: true, map: null, plan: laid(null), shelf: [], elsewhere });
    expect(l).toEqual({ subject: { id: 'obgyn', name: 'Obstetrics & Gynaecology', textbook: 'Williams Obstetrics 26e' }, own: true, book: null, notes: 0, read: 0, continue: null, parts: [], elsewhere });
  });
  it('minutes left: never under a minute, never more than the note', () => {
    expect(minutesLeftAt(12, 0.5)).toBe(6);
    expect(minutesLeftAt(12, 0.99)).toBe(1);
    expect(minutesLeftAt(12, 0.01)).toBe(12);
  });
});
