import { describe, expect, it } from 'vitest';
import { beganLine, countdown, dayName, examPhrase, finishLine, greeting, laterHead, longDate, lastWordsTogether, pathCount, topicLine } from './labels';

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
  it('counts the path’s topics read', () => {
    expect(pathCount(2, 5)).toBe('2 of 5 read');
  });
  it('keeps a sentence’s last two words together when a line wraps', () => {
    expect(lastWordsTogether('High-yield for your exit exam, so it comes first.')).toBe('High-yield for your exit exam, so it comes\u00A0first.');
    expect(lastWordsTogether('Read.')).toBe('Read.');
  });

  it('one finish date, the next topic’s day and the day the path began (premium pass, R1-253)', () => {
    expect(finishLine('ready', '2027-05-18', true, '2028-05-15')).toBe('On track to finish Tue\u00A018\u00A0May\u00A02027');
    expect(finishLine('ready', '2027-05-18', null, '2028-05-15')).toBe('On track to finish Tue\u00A018\u00A0May\u00A02027');
    expect(finishLine('doneToday', '2027-05-18', false, '2028-05-15')).toBe('At this pace you finish Tue\u00A018\u00A0May\u00A02027');
    expect(finishLine('pathDone', null, true, '2028-05-15')).toBe('Path complete');
    expect(finishLine('ready', null, true, '2028-05-15')).toBeNull();
    expect(finishLine('ready', '2028-06-02', true, '2028-05-15')).toBe('You finish Fri\u00A02\u00A0Jun\u00A02028, after your exam');
    expect(laterHead('2026-12-21', '2026-12-20')).toBe('Next, tomorrow');
    expect(laterHead('2026-12-22', '2026-12-20')).toBe('Next, on Tuesday');
    expect(laterHead('2027-01-04', '2026-12-20')).toBe('Next, on Mon 4 Jan');
    const day = (date: string, before: boolean) => ({ date, active: false, before });
    const week = ['14', '15', '16', '17', '18', '19', '20'].map((d, i) => day(`2026-12-${d}`, i < 4));
    expect(beganLine(week, '2026-12-20')).toBe('Your path began on Friday.');
    expect(beganLine(week, '2026-12-18')).toBe('Your path begins today.');
    expect(beganLine(week.map((d, i) => ({ ...d, active: i === 1 })), '2026-12-20')).toBe('Your new path began on Friday.');
    expect(beganLine(week.map((d) => ({ ...d, before: false })), '2026-12-20')).toBeNull();
    expect(beganLine(week.map(({ date, active }) => ({ date, active })), '2026-12-20')).toBeNull();
  });
});
