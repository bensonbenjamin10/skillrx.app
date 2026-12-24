import { describe, expect, it } from 'vitest';
import { beganLine, countdown, dayName, examPhrase, greeting, longDate, lastWordsTogether, topicLine } from './labels';

describe('Today labels', () => {
  it('greets by the time of day', () => {
    expect(greeting(8, 'Dr Priya')).toBe('Good morning, Dr Priya');
    expect(greeting(14, null)).toBe('Good afternoon');
    expect(greeting(20, 'Dr Priya')).toBe('Good evening, Dr Priya');
  });
  it('writes the countdown and the exam as the boards do', () => {
    expect(countdown(508)).toBe('508 days');
    expect(countdown(1)).toBe('1 day');
    expect(examPhrase({ id: 'exit-exam', name: 'Exit exam', date: '2028-05-15', daysLeft: 1, monthsLeft: 0 })).toBe('your exit exam, May 2028');
    expect(examPhrase({ id: 'neet-pg', name: 'NEET PG', date: '2027-08-15', daysLeft: 1, monthsLeft: 0 })).toBe('your NEET PG, Aug 2027');
  });
  it('describes the topic step', () => {
    const t = { slug: 's', title: 'T', chapter: { number: 1, title: 'C' }, highYield: true, minutes: 15, noteMinutes: 12, checks: 3, sections: [], taster: false };
    expect(topicLine(t)).toBe('Note · about 15 min · 3 checks inside');
  });
  it('names days and dates', () => {
    expect(dayName('2026-12-10')).toBe('Thu');
    expect(longDate('2026-12-10')).toBe('Thursday, 10 December');
  });
  it('keeps a sentence’s last two words together when a line wraps', () => {
    expect(lastWordsTogether('High-yield for your exit exam, so it comes first.')).toBe('High-yield for your exit exam, so it comes\u00A0first.');
    expect(lastWordsTogether('Read.')).toBe('Read.');
  });

  it('the day the path began (premium pass, R1-253)', () => {
    const day = (date: string, before: boolean) => ({ date, active: false, before });
    const week = ['14', '15', '16', '17', '18', '19', '20'].map((d, i) => day(`2026-12-${d}`, i < 4));
    expect(beganLine(week, '2026-12-20')).toBe('Your path began on Friday.');
    expect(beganLine(week, '2026-12-18')).toBe('Your path begins today.');
    expect(beganLine(week.map((d, i) => ({ ...d, active: i === 1 })), '2026-12-20')).toBe('Your new path began on Friday.');
    expect(beganLine(week.map((d) => ({ ...d, before: false })), '2026-12-20')).toBeNull();
    expect(beganLine(week.map(({ date, active }) => ({ date, active })), '2026-12-20')).toBeNull();
  });
});
