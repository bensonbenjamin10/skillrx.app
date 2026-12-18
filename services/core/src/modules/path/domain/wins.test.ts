import { addDays, type BookToc } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { winOf, type WinInput } from './wins';

const tz = 'Asia/Kolkata';
const day = '2026-12-18';
/** 9 pm in India on a reading day. */
const evening = (d: string) => new Date(`${d}T15:30:00Z`);

const chapter = (number: number, part: string | null, slugs: string[]) => ({ number, part, topics: slugs.map((slug) => ({ slug })) });
const map = (...chapters: ReturnType<typeof chapter>[]) => ({ chapters }) as unknown as BookToc;
const book = map(chapter(1, 'Infectious diseases', ['a', 'b']), chapter(2, 'Infectious diseases', ['c']), chapter(3, 'The kidney', ['d']), chapter(4, null, ['e']));
const days = (last: string, n: number) => new Set(Array.from({ length: n }, (_, k) => addDays(last, -k)));
const base: WinInput = { map: book, finished: [], tz, day, active: new Set(), off: new Set() };
const done = (slug: string, d: string) => ({ topicSlug: slug, completedAt: evening(d) });

describe('winOf (R1-213): the win of a reading day', () => {
  it('a part whose last live note she finished that day, with its note count', () => {
    const finished = [done('a', '2026-12-10'), done('b', '2026-12-12'), done('c', day)];
    expect(winOf({ ...base, finished })).toEqual({ kind: 'part', part: 'Infectious diseases', notes: 3 });
  });

  it('not on the day after, nor before the part is whole, nor for a chapter in no part', () => {
    const finished = [done('a', '2026-12-10'), done('b', '2026-12-12'), done('c', '2026-12-17'), done('e', day)];
    expect(winOf({ ...base, finished })).toBeNull();
    expect(winOf({ ...base, finished: [done('a', day), done('b', day)] })).toBeNull();
  });

  it('a note finished at 1:30 am counts on the day before; one at 4:30 am on its own day', () => {
    // 19 Dec 01:30 IST is still the 18th's reading day; 04:30 IST is the 19th's.
    expect(winOf({ ...base, finished: [{ topicSlug: 'd', completedAt: new Date('2026-12-18T20:00:00Z') }] })).toEqual({ kind: 'part', part: 'The kidney', notes: 1 });
    expect(winOf({ ...base, finished: [{ topicSlug: 'd', completedAt: new Date('2026-12-18T23:00:00Z') }] })).toBeNull();
  });

  it('a 7-day and a 30-day streak, on the day it is reached only', () => {
    expect(winOf({ ...base, active: days(day, 7) })).toEqual({ kind: 'streak', days: 7 });
    expect(winOf({ ...base, active: days(day, 30) })).toEqual({ kind: 'streak', days: 30 });
    expect(winOf({ ...base, active: days(day, 8) })).toBeNull();
    expect(winOf({ ...base, active: days(day, 6) })).toBeNull();
  });

  it('a day off passes over the run; a day not read on is no win', () => {
    const active = days(day, 7);
    active.delete('2026-12-15');
    expect(winOf({ ...base, active, off: new Set(['2026-12-15']) })).toBeNull();
    active.add(addDays(day, -7));
    expect(winOf({ ...base, active, off: new Set(['2026-12-15']) })).toEqual({ kind: 'streak', days: 7 });
    expect(winOf({ ...base, active: days(addDays(day, -1), 7) })).toBeNull();
  });

  it('a finished part comes before a streak; nothing published, no part', () => {
    expect(winOf({ ...base, finished: [done('d', day)], active: days(day, 7) })).toMatchObject({ kind: 'part' });
    expect(winOf({ ...base, map: null, finished: [done('d', day)] })).toBeNull();
  });
});
