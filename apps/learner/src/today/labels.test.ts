import { describe, expect, it } from 'vitest';
import { countdown, dayName, examPhrase, greeting, longDate, lastWordsTogether, pathCount, pathLine, topicLine } from './labels';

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
  it('says where the plan stands under the path bar, with its first mock, or that the path is finished', () => {
    expect(pathLine('ready', 2, '2027-01-03')).toBe('Week 2 of your plan\u00A0· first\u00A0mock\u00A0Sun\u00A03\u00A0Jan');
    expect(pathLine('doneToday', 1, null)).toBe('Week 1 of your plan');
    expect(pathLine('pathDone', 9, '2027-01-03')).toBe('Path complete');
  });
  it('counts the path’s topics read', () => {
    expect(pathCount(2, 5)).toBe('2 of 5 read');
  });
  it('keeps the mock’s date whole and a sentence’s last two words together when a line wraps', () => {
    // No-break spaces inside "first mock Wed 30 Sep": the only place the line may break is at the dot.
    expect(pathLine('ready', 12, '2026-09-30').split(' ')).toEqual(['Week', '12', 'of', 'your', 'plan\u00A0·', 'first\u00A0mock\u00A0Wed\u00A030\u00A0Sep']);
    expect(lastWordsTogether('High-yield for your exit exam, so it comes first.')).toBe('High-yield for your exit exam, so it comes\u00A0first.');
    expect(lastWordsTogether('Read.')).toBe('Read.');
  });
});
