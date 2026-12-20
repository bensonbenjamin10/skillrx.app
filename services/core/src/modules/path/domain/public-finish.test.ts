import { describe, expect, it } from 'vitest';
import type { DailyMinutes } from '@skillrx/contracts';
import { finishDate, finishOf, type FinishInput } from './public-finish';

const TODAY = '2026-12-20';
const OFFERED: DailyMinutes[] = [15, 30, 45, 60];
/** A path of 173 notes that takes 2600 minutes: the planner's last day at each daily time. */
const days = (m: DailyMinutes): number => Math.ceil(2600 / m) - 1;
const at = (over: Partial<FinishInput> = {}): FinishInput => ({
  today: TODAY,
  exam: { name: 'Exit exam', date: '2028-05-15' },
  dailyMinutes: 30,
  notes: 173,
  finishDayAt: days,
  offered: OFFERED,
  ...over,
});

describe('finishOf: the finish she sees before she signs up (ADR-0034)', () => {
  it('says the date with its year, and how long before the exam (OP4)', () => {
    expect(finishOf(at())).toEqual({
      by: '2027-03-16',
      line: 'At 30 min a day you finish all 173 notes by Tue 16 Mar 2027, about 14 months before your exit exam.',
      after: false,
      fits: null,
    });
  });

  it('the year is said even for a finish weeks away', () => {
    expect(finishDate('2027-01-04')).toBe('Mon 4 Jan 2027');
    expect(finishOf(at({ finishDayAt: () => 15 }))?.line).toBe('At 30 min a day you finish all 173 notes by Mon 4 Jan 2027, about 17 months before your exit exam.');
  });

  it('after the exam: says so and names the least daily time that finishes before it (OP4b)', () => {
    const f = finishOf(at({ exam: { name: 'Exit exam', date: '2027-03-31' }, dailyMinutes: 15 }));
    expect(f).toEqual({
      by: '2027-06-11',
      line: 'At 15 min a day you finish all 173 notes on Fri 11 Jun 2027, about 2 months after your exit exam.',
      after: true,
      fits: { minutes: 30, line: 'finishes before it' },
    });
  });

  it('after the exam even at the longest time: no time is offered', () => {
    const f = finishOf(at({ exam: { name: 'NEET PG', date: '2027-01-10' }, dailyMinutes: 15 }));
    expect(f).toMatchObject({ after: true, fits: null });
    expect(f?.line).toMatch(/after NEET PG\.$/);
  });

  it('the day of, and the day before, the exam', () => {
    expect(finishOf(at({ finishDayAt: () => 10, exam: { name: 'Exit exam', date: '2026-12-30' } }))?.line).toMatch(/, the day of your exit exam\.$/);
    expect(finishOf(at({ finishDayAt: () => 9, exam: { name: 'Exit exam', date: '2026-12-30' } }))?.line).toMatch(/, the day before your exit exam\.$/);
  });

  it('one note, and nothing published', () => {
    expect(finishOf(at({ notes: 1, finishDayAt: () => 0 }))?.line).toMatch(/^At 30 min a day you finish your one note by Sun 20 Dec 2026,/);
    expect(finishOf(at({ notes: 0, finishDayAt: () => null }))).toBeNull();
  });
});
