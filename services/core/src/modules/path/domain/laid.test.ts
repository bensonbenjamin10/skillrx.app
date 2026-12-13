import { describe, expect, it } from 'vitest';
import { planDates, plannable } from './laid';
import type { ProfileState } from './profile';

const goal = (over: Partial<ProfileState> = {}): ProfileState =>
  ({ segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDate: '2027-05-15', targetDateSetBy: 'calendar', dailyMinutes: 30, completedAt: new Date('2026-12-01T04:00:00Z'), planStartedAt: null, ...over }) as ProfileState;
const exam = { id: 'exit-exam', name: 'Exit exam' };

describe('a goal the planner can lay', () => {
  it('needs a stage, a daily time, an exam date and an exam the catalogue still offers', () => {
    expect(plannable(goal(), exam)).toEqual({ segment: 'resident', dailyMinutes: 30, targetDate: '2027-05-15', specialtyId: 'general-medicine', exam });
    expect(plannable(goal(), null)).toBeNull();
    expect(plannable(goal({ dailyMinutes: null }), exam)).toBeNull();
    expect(plannable(goal({ targetDate: null }), exam)).toBeNull();
    expect(plannable(goal({ segment: null }), exam)).toBeNull();
  });
});

describe("the doctor's dates", () => {
  it('are in their own time zone, India’s when they have not said', () => {
    // 02:00 UTC on the 13th is 07:30 on the 13th in India and 21:00 on the 12th in New York.
    const now = new Date('2026-12-13T02:00:00Z');
    const started = new Date('2026-12-01T04:00:00Z');
    expect(planDates(started, null, now)).toEqual({ tz: 'Asia/Kolkata', today: '2026-12-13', start: '2026-12-01', week: 2, at: now });
    expect(planDates(started, 'America/New_York', now)).toEqual({ tz: 'America/New_York', today: '2026-12-12', start: '2026-11-30', week: 2, at: now });
  });
  it('turn at 4 am, as the meter’s day does: reading past midnight is still the evening’s day (review 4 H2)', () => {
    const started = new Date('2026-12-01T04:00:00Z');
    // 01:30 in India on the 13th is still the 12th; 03:59 too; 04:00 is the 13th.
    const day = (iso: string) => planDates(started, null, new Date(iso)).today;
    expect(['2026-12-12T20:00:00Z', '2026-12-12T22:29:00Z', '2026-12-12T22:30:00Z'].map(day)).toEqual(['2026-12-12', '2026-12-12', '2026-12-13']);
    // A plan started at 01:00 began on the evening before.
    expect(planDates(new Date('2026-12-12T19:30:00Z'), null, new Date('2026-12-13T02:00:00Z'))).toMatchObject({ start: '2026-12-12', today: '2026-12-13' });
  });
  it('count weeks from the day the plan started: days 0 to 6 are week 1', () => {
    const started = new Date('2026-12-01T04:00:00Z');
    const week = (day: string) => planDates(started, null, new Date(`${day}T06:00:00Z`)).week;
    expect(['2026-12-01', '2026-12-07', '2026-12-08', '2026-12-15'].map(week)).toEqual([1, 1, 2, 3]);
  });
  it('never start after today (a zone change can put the start a day ahead)', () => {
    const now = new Date('2026-12-12T20:00:00Z');
    expect(planDates(now, 'America/New_York', now)).toMatchObject({ today: '2026-12-12', start: '2026-12-12', week: 1 });
    // Started "tomorrow" by India's date, read today from a zone behind it.
    expect(planDates(new Date('2026-12-13T02:00:00Z'), 'America/New_York', now)).toMatchObject({ start: '2026-12-12', week: 1 });
  });
});
