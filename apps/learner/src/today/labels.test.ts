import { describe, expect, it } from 'vitest';
import { countdown, dayLetter, examPhrase, greeting, longDate, topicLine } from './labels';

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
    expect(topicLine(t, false)).toBe('Note · about 15 min · 3 checks inside');
    expect(topicLine(t, true)).toBe('Topic note · about 15 min for you · 3 checks inside');
  });
  it('names days and dates', () => {
    expect(dayLetter('2026-12-10', false)).toBe('T');
    expect(dayLetter('2026-12-10', true)).toBe('Thu');
    expect(longDate('2026-12-10')).toBe('Thursday, 10 December');
  });
});
