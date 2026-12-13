import { describe, expect, it } from 'vitest';
import { composeSession, gotItInDays, LADDER, noteShare, pendingTurns, ratedCounts, readingDate, recallMinutes, recallOrder, schedule } from './recall';

describe('recall: the reading day starts at 4 am in the doctor zone (as the meter)', () => {
  it('in India, 3:59 am is still yesterday and 4:00 am is today', () => {
    expect(readingDate(new Date('2026-12-10T22:29:59Z'), 'Asia/Kolkata')).toBe('2026-12-10');
    expect(readingDate(new Date('2026-12-10T22:30:00Z'), 'Asia/Kolkata')).toBe('2026-12-11');
    // A doctor who reads from 5:50 to 6:20 every morning is in one day (D-56).
    expect(['2026-12-11T00:20:00Z', '2026-12-11T00:50:00Z'].map((t) => readingDate(new Date(t), 'Asia/Kolkata'))).toEqual(['2026-12-11', '2026-12-11']);
    expect(readingDate(new Date('2026-12-11T18:29:00Z'), 'Asia/Kolkata')).toBe('2026-12-11'); // 23:59 IST
  });
  it('follows the zone, and an unknown zone is India', () => {
    expect(readingDate(new Date('2026-12-11T08:30:00Z'), 'America/New_York')).toBe('2026-12-10'); // 03:30 EST, before 4 am
    expect(readingDate(new Date('2026-12-11T12:00:00Z'), 'America/New_York')).toBe('2026-12-11');
    expect(readingDate(new Date('2026-12-11T00:30:00Z'), 'Mars/Olympus')).toBe('2026-12-11');
  });
  it('cuts at 4 am in a zone 45 minutes off the hour, and across a summer-time change', () => {
    expect(readingDate(new Date('2026-12-10T22:14:59Z'), 'Asia/Kathmandu')).toBe('2026-12-10'); // 03:59 there
    expect(readingDate(new Date('2026-12-10T22:15:00Z'), 'Asia/Kathmandu')).toBe('2026-12-11');
    // London, the night the clocks go forward (29 March 2026): 03:30 BST is 02:30 UTC.
    expect(readingDate(new Date('2026-03-29T02:30:00Z'), 'Europe/London')).toBe('2026-03-28');
    expect(readingDate(new Date('2026-03-29T03:00:00Z'), 'Europe/London')).toBe('2026-03-29');
  });
});

describe('recall: the schedule', () => {
  const today = '2026-12-11';
  it('forgot: back to the first rung, due today, and again at the end of this session (at most twice)', () => {
    expect(schedule(3, 'forgot', today)).toEqual({ step: 0, dueOn: today, again: true });
    expect(schedule(0, 'forgot', today, 3)).toEqual({ step: 0, dueOn: today, again: false });
    expect(schedule(0, 'forgot', today, 1, false)).toEqual({ step: 0, dueOn: today, again: false }); // a late reply to yesterday's session
  });
  it('hard: tomorrow, same rung', () => {
    expect(schedule(2, 'hard', today)).toEqual({ step: 2, dueOn: '2026-12-12', again: false });
  });
  it('gotIt: the interval grows 3 → 7 → 16 → 35 days and stays there', () => {
    expect(LADDER).toEqual([1, 3, 7, 16, 35]);
    expect(schedule(0, 'gotIt', today).dueOn).toBe('2026-12-14');
    expect(schedule(1, 'gotIt', today).dueOn).toBe('2026-12-18');
    expect(schedule(2, 'gotIt', today).dueOn).toBe('2026-12-27');
    expect(schedule(3, 'gotIt', today)).toEqual({ step: 4, dueOn: '2027-01-15', again: false });
    expect(schedule(4, 'gotIt', today)).toEqual({ step: 4, dueOn: '2027-01-15', again: false });
  });
  it('"Got it · in N days" names the same interval the schedule gives', () => {
    expect([0, 1, 2, 3, 4].map(gotItInDays)).toEqual([3, 7, 16, 35, 35]);
    for (const step of [0, 1, 2, 3, 4]) expect(schedule(step, 'gotIt', today).dueOn).toBe(new Date(Date.UTC(2026, 11, 11 + gotItInDays(step))).toISOString().slice(0, 10));
  });
});

describe('recall: the order and the turns', () => {
  const c = (id: string, priority: number, dueOn: string, made = 0) => ({ id, priority, dueOn, createdAt: new Date(made), seq: made });
  it('confident misses first, then misses, then guesses, then the note’s cards; within one, the longest overdue, then the oldest', () => {
    const ordered = recallOrder([c('note', 3, '2026-12-01'), c('guess', 2, '2026-12-10'), c('sure2', 0, '2026-12-10', 2), c('miss', 1, '2026-12-09'), c('sure1', 0, '2026-12-10', 1), c('sure0', 0, '2026-12-08')]);
    expect(ordered.map((x) => x.id)).toEqual(['sure0', 'sure1', 'sure2', 'miss', 'guess', 'note']);
  });
  it('a forgotten card queued again keeps its later turn after one rating', () => {
    expect(pendingTurns(['a', 'b', 'c', 'a'], new Map([['a', 1], ['b', 1]]))).toEqual(['c', 'a']);
    expect(pendingTurns(['a', 'b'], new Map())).toEqual(['a', 'b']);
    expect(ratedCounts([{ cardId: 'a' }, { cardId: 'b' }, { cardId: 'a' }])).toEqual(new Map([['a', 2], ['b', 1]]));
  });
  it('about 20 seconds a card', () => {
    expect([recallMinutes(0), recallMinutes(1), recallMinutes(8), recallMinutes(12)]).toEqual([0, 1, 3, 4]);
  });
});

describe('recall: a share of each session is kept for the note’s cards (review L8)', () => {
  const card = (id: string, priority: number) => ({ id, priority, dueOn: '2026-12-01', createdAt: new Date(0), seq: 0 });
  const misses = Array.from({ length: 10 }, (_, i) => card(`m${i}`, 0));
  const notes = Array.from({ length: 5 }, (_, i) => card(`n${i}`, 3));
  it('a third of the day’s number, at least 2', () => {
    expect([noteShare(8), noteShare(3), noteShare(12), noteShare(1)]).toEqual([3, 2, 4, 1]);
  });
  it('misses first, but the note’s cards keep their share; room left unused goes to the other side', () => {
    expect(composeSession(misses, notes, 8).map((c) => c.id)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'n0', 'n1', 'n2']);
    expect(composeSession(misses.slice(0, 2), notes, 8).map((c) => c.id)).toEqual(['m0', 'm1', 'n0', 'n1', 'n2', 'n3', 'n4']);
    expect(composeSession(misses, [], 8)).toHaveLength(8);
    expect(composeSession(misses, notes.slice(0, 1), 8).map((c) => c.id).at(-1)).toBe('n0');
  });
});
