import { describe, expect, it } from 'vitest';
import { planFinishesOf, type PlanFinishesInput } from './plan-finishes';

const exit = { name: 'Exit exam', date: '2027-02-23' };
const neet = { name: 'NEET PG', date: '2027-07-13' };
const of = (ends: Record<number, string>, o: Partial<PlanFinishesInput> = {}) =>
  planFinishesOf({ today: '2026-12-26', exam: exit, dailyMinutes: 15, freeMinutes: 15, finishAt: (m) => ends[m] ?? null, ...o });
const lines = (f: ReturnType<typeof of>) => f?.withPlan.map((m) => m.line);

describe('her dates on the Plans page (R1-301)', () => {
  it('free reading ends after the exam: the least time that ends before it is suggested', () => {
    const f = of({ 15: '2027-05-13', 30: '2027-02-24', 45: '2027-02-01', 60: '2027-01-22' });
    expect(f).toMatchObject({ kind: 'slow', title: 'On 15 free minutes a day, you finish after your exam', suggested: 45, free: { minutes: 15, by: '2027-05-13', after: true } });
    expect(lines(f)).toEqual(['Even 30 minutes ends a day late. 45 gets you there.', 'At 45 minutes you finish 3 weeks before it.', 'At 60 minutes you finish 5 weeks before it.']);
  });

  it('she planned more than free reading gives: her own time is suggested, and the exam is named', () => {
    const f = of({ 15: '2027-08-17', 30: '2027-04-24', 45: '2027-03-01', 60: '2027-02-10' }, { exam: neet, dailyMinutes: 60 });
    expect(f).toMatchObject({ kind: 'short', title: 'Your plan is 60 minutes a day. Free reading gives 15', suggested: 60 });
    expect(lines(f)?.[2]).toBe('At 60 minutes you finish about 5 months before NEET PG.');
  });

  it('free reading is enough: it says so for every time, whatever she planned', () => {
    const f = of({ 15: '2027-04-09', 30: '2027-02-10', 45: '2027-01-24', 60: '2027-01-16' }, { exam: { name: 'Exit exam', date: '2028-05-15' }, dailyMinutes: 30 });
    expect(f).toMatchObject({ kind: 'enough', title: '15 free minutes a day are enough for your exam', suggested: 30 });
    expect(new Set(lines(f))).toEqual(new Set(['You finish about 13 months before it. A plan only lets you read more in a day.']));
  });

  it('no time ends before the exam: the longest is suggested, with how much sooner it is', () => {
    const f = of({ 15: '2027-12-01', 30: '2027-07-01', 45: '2027-05-01', 60: '2027-03-02' });
    expect(f?.suggested).toBe(60);
    expect(lines(f)?.[2]).toBe('Even 60 minutes ends 1 week late. That is about 9 months sooner than on free reading.');
  });

  it('her own longer time ends late too: the least one that does not is suggested', () => {
    const f = of({ 15: '2027-05-13', 30: '2027-02-24', 45: '2027-02-01', 60: '2027-01-22' }, { dailyMinutes: 30 });
    expect(f).toMatchObject({ kind: 'short', suggested: 45 });
    expect(lines(f)?.[0]).toBe('Even 30 minutes ends a day after your exit exam. 45 gets you there.');
  });

  it('on the day of the exam is not before it', () => {
    const f = of({ 15: '2027-02-23', 30: '2027-02-22', 45: '2027-02-01', 60: '2027-01-22' });
    expect(f).toMatchObject({ kind: 'slow', title: 'On 15 free minutes a day, you finish on the day of your exam', suggested: 30 });
    expect(lines(f)?.[0]).toBe('At 30 minutes you finish the day before it.');
    const late = of({ 15: '2027-05-13', 30: '2027-02-23', 45: '2027-02-01', 60: '2027-01-22' });
    expect(late?.suggested).toBe(45);
    expect(lines(late)?.[0]).toBe('At 30 minutes you finish on the day of your exam.');
  });

  it('nothing to show: all read, no free reading, free reading as long as any day, or the exam has come', () => {
    const ends = { 15: '2027-05-13', 60: '2027-01-22' };
    expect(of({})).toBeNull();
    expect(of(ends, { freeMinutes: 0 })).toBeNull();
    expect(of({ ...ends, 90: '2027-01-02' }, { freeMinutes: 90 })).toBeNull();
    expect(of(ends, { today: '2027-02-23' })).toBeNull();
  });
});
