import { addDays, type BookMap } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { winOf, type WinInput } from './wins';

const tz = 'Asia/Kolkata';
const day = '2026-12-18';
/** 9 pm in India on a reading day. */
const evening = (d: string) => new Date(`${d}T15:30:00Z`);

type Ch = { number: number; part: string | null; partNumber: number | null; topics: Array<{ slug: string; alsoCovers: number[] }> };
const chapter = (number: number, part: string | null, partNumber: number | null, slugs: string[], covers: number[] = []): Ch => ({
  number,
  part,
  partNumber,
  topics: slugs.map((slug) => ({ slug, alsoCovers: covers })),
});
const bookOf = (...chapters: Ch[]) => ({ parts: [{ number: 2, title: 'Infectious diseases', sections: [] }], chapters }) as unknown as BookMap;
const book = bookOf(
  chapter(1, 'Infectious diseases', 2, ['a', 'b']),
  chapter(2, 'Infectious diseases', 2, ['c'], [3]),
  chapter(3, 'Infectious diseases', 2, []),
  chapter(4, 'The kidney', null, ['d']),
  chapter(5, 'The kidney', null, []),
  chapter(6, null, null, ['e']),
  chapter(7, 'The heart', null, ['f']),
);
const days = (last: string, n: number) => new Set(Array.from({ length: n }, (_, k) => addDays(last, -k)));
const base: WinInput = { books: [book], finished: [], tz, day, active: new Set(), off: new Set() };
const done = (slug: string, d: string) => ({ topicSlug: slug, completedAt: evening(d) });

describe('winOf (R1-213): the win of a reading day', () => {
  it('a part whose every chapter has a note (its own or one covering it), the last finished that day', () => {
    const finished = [done('a', '2026-12-10'), done('b', '2026-12-12'), done('c', day)];
    expect(winOf({ ...base, finished })).toEqual({ kind: 'part', number: 2, part: 'Infectious diseases', notes: 3 });
  });

  it('never a part with a chapter still on the way, however much of it she read (review H1)', () => {
    expect(winOf({ ...base, finished: [done('d', day)] })).toBeNull();
  });

  it('not on the day after, nor before the part is whole, nor for a chapter in no part', () => {
    const finished = [done('a', '2026-12-10'), done('b', '2026-12-12'), done('c', '2026-12-17'), done('e', day)];
    expect(winOf({ ...base, finished })).toBeNull();
    expect(winOf({ ...base, finished: [done('a', day), done('b', day)] })).toBeNull();
  });

  it('a note finished at 1:30 am counts on the day before; one at 4:30 am on its own day', () => {
    // 19 Dec 01:30 IST is still the 18th's reading day; 04:30 IST is the 19th's.
    expect(winOf({ ...base, finished: [{ topicSlug: 'f', completedAt: new Date('2026-12-18T20:00:00Z') }] })).toEqual({ kind: 'part', number: null, part: 'The heart', notes: 1 });
    expect(winOf({ ...base, finished: [{ topicSlug: 'f', completedAt: new Date('2026-12-18T23:00:00Z') }] })).toBeNull();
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
    expect(winOf({ ...base, finished: [done('f', day)], active: days(day, 7) })).toMatchObject({ kind: 'part' });
    expect(winOf({ ...base, books: [], finished: [done('f', day)] })).toBeNull();
  });
});
