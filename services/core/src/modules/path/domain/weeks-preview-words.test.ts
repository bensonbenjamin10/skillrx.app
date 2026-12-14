import { describe, expect, it } from 'vitest';
import { choiceLines, daysLabel, finishTail, fitsOf, kindOf, lineOf, moreLine, movesLine, type Finish, type Told } from './weeks-preview-words';
import { dayFar, weekSetOf } from './weeks-view';
import { NO_WEEKS, settingsOf, type StoredWeeks } from './weeks';

const TODAY = '2026-12-12';
const finish: Finish = { total: 48, before: '2026-12-24', after: '2026-12-26', today: TODAY, firstMock: '2026-12-27', exam: { name: 'Exit exam', date: '2027-05-15' } };
const told = (t: Partial<Told> = {}): Told => ({
  step: 'final',
  kind: 'changed',
  noun: 'day',
  those: ['2026-12-15', '2026-12-16', '2026-12-17'],
  minutes: [15, 15, 15],
  laidAt: t.minutes ?? [15, 15, 15],
  laid: [1, 1, 1],
  changedDays: ['2026-12-15', '2026-12-16', '2026-12-17'],
  dailyMinutes: 30,
  finish,
  shifts: { count: 19, min: 1, max: 2 },
  first: { change: 'none' },
  free: false,
  over: null,
  ...t,
});

describe('days by name', () => {
  it('up to three in a row are named one by one, sharing their month; a longer run by its ends', () => {
    expect(daysLabel(['2026-12-18'])).toBe('Fri 18 Dec');
    expect(daysLabel(['2026-12-15', '2026-12-16'])).toBe('Tue 15 and Wed 16 Dec');
    expect(daysLabel(['2026-12-15', '2026-12-16', '2026-12-17'])).toBe('Tue 15, Wed 16 and Thu 17 Dec');
    expect(daysLabel(['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'])).toBe('Tue 15 to Fri 18 Dec');
    expect(daysLabel(['2026-12-31', '2027-01-01'])).toBe('Thu 31 Dec and Fri 1 Jan');
    expect(daysLabel(['2026-12-19', '2026-12-26'])).toBe('Sat 19 and Sat 26 Dec');
    // A day before a run keeps its month: the run names its own.
    expect(daysLabel(['2026-12-13', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'])).toBe('Sun 13 Dec and Tue 15 to Fri 18 Dec');
  });
  it('four names at the most, then the days left are counted', () => {
    const weekends = ['2026-12-19', '2026-12-20', '2026-12-26', '2026-12-27', '2027-01-02', '2027-01-03'];
    expect(daysLabel(weekends.slice(0, 4))).toBe('Sat 19, Sun 20, Sat 26 and Sun 27 Dec');
    expect(daysLabel(weekends)).toBe('Sat 19, Sun 20, Sat 26 Dec and 3 more days');
    expect(daysLabel([...weekends.slice(0, 3), '2027-01-09', '2027-01-16'])).toBe('Sat 19, Sun 20, Sat 26 Dec and 2 more days');
    // The days left are counted day by day, a run among them too.
    expect(daysLabel(['2026-12-13', '2026-12-15', '2026-12-17', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-26'])).toBe('Sun 13, Tue 15, Thu 17 Dec and 6 more days');
  });
  it('a day far off carries its year, from 300 days ahead', () => {
    expect([dayFar('2027-01-10', TODAY), dayFar('2027-10-07', TODAY), dayFar('2027-10-08', TODAY), dayFar('2028-04-02', TODAY)]).toEqual(['Sun 10 Jan', 'Thu 7 Oct', 'Fri 8 Oct 2027', 'Sun 2 Apr 2028']);
  });
});

describe('how far the topics move', () => {
  it('a day or two needs no direction; a count of days says which way', () => {
    expect(movesLine({ count: 19, min: 1, max: 2 })).toBe('19 topics move a day or two');
    expect(movesLine({ count: 16, min: 1, max: 2 }, true)).toBe('16 later topics move a day or two');
    expect(movesLine({ count: 1, min: 1, max: 1 })).toBe('1 topic moves a day');
    expect(movesLine({ count: 1, min: 2, max: 2 }, true)).toBe('1 later topic moves 2 days later');
    expect(movesLine({ count: 5, min: 2, max: 2 })).toBe('5 topics move 2 days later');
    expect(movesLine({ count: 5, min: 1, max: 5 })).toBe('5 topics move up to 5 days later');
    expect(movesLine({ count: 5, min: 2, max: 3 })).toBe('5 topics move up to 3 days later');
    expect(movesLine({ count: 5, min: 1, max: 3 })).toBe('5 topics move up to 3 days later');
    expect(movesLine({ count: 4, min: -1, max: -1 })).toBe('4 topics move a day earlier');
    expect(movesLine({ count: 4, min: -2, max: -1 })).toBe('4 topics move a day or two earlier');
    expect(movesLine({ count: 4, min: -6, max: -3 })).toBe('4 topics move up to 6 days earlier');
    expect(movesLine({ count: 20, min: -9, max: 3 })).toBe('20 topics change days');
    expect(movesLine({ count: 1, min: -9, max: -9 })).toBe('1 topic moves 9 days earlier');
    expect(moreLine(12, '2027-01-09', TODAY)).toBe('12 more after Sat 9 Jan');
    // When the list stops within a day, the rest start on it.
    expect(moreLine(12, '2027-01-09', TODAY, true)).toBe('12 more from Sat 9 Jan');
  });
});

describe('where the finish falls', () => {
  it('is read against the first mock while the path ends by it, else against the exam', () => {
    const f = (after: string, before = finish.before): Finish => ({ ...finish, before, after });
    expect(finishTail(f('2026-12-26'), '2026-12-26')).toBe('the day before your first mock');
    expect(finishTail(f('2026-12-23'), '2026-12-23')).toBe('4 days before your first mock');
    expect(finishTail(f('2026-12-27'), '2026-12-27')).toBe('the day of your first mock');
    expect(finishTail(f('2027-01-10'), '2027-01-10')).toBe('2 weeks after your first mock');
    expect(finishTail(f('2027-05-15'), '2027-05-15')).toBe('the day of your exit exam');
    expect(finishTail(f('2027-06-01'), '2027-06-01')).toBe('after your exit exam on Sat 15 May');
    // A path that ran past its first mock before the change: the exam is what it is read against.
    expect(finishTail(f('2027-03-02', '2027-03-01'), '2027-03-02')).toBe('about 2 months before your exit exam');
    // ...unless the change brings it in before the mock.
    expect(finishTail(f('2026-12-25', '2027-01-05'), '2026-12-25')).toBe('2 days before your first mock');
    expect(finishTail({ ...f('2027-05-14'), firstMock: null }, '2027-05-14')).toBe('the day before your exit exam');
    expect([fitsOf(null, '2026-12-27', '2027-05-15'), fitsOf('2026-12-26', '2026-12-27', '2027-05-15'), fitsOf('2026-12-27', '2026-12-27', '2027-05-15'), fitsOf('2026-12-28', '2026-12-27', '2027-05-15')]).toEqual([null, 'beforeMock', 'onMock', 'afterMock']);
    expect([fitsOf('2026-12-28', null, '2027-05-15'), fitsOf('2027-05-15', '2026-12-27', '2027-05-15'), fitsOf('2027-05-16', null, '2027-05-15')]).toEqual(['beforeExam', 'onExam', 'afterExam']);
  });
  it('the preview closes on it: still, on the day, after, and against the exam', () => {
    const close = (after: string, before = finish.before, more: Partial<Finish> = {}) => lineOf(told({ finish: { ...finish, before, after, ...more } }))!.split(', and ')[1];
    expect(close('2026-12-26')).toBe('you still finish before your first mock.');
    expect(close('2026-12-27')).toBe('you finish on the day of your first mock.');
    expect(close('2027-01-10')).toBe('you finish after your first mock, on Sun 10 Jan.');
    expect(close('2026-12-25', '2027-01-05')).toBe('you finish before your first mock.');
    expect(close('2026-12-25', '2026-12-27')).toBe('you finish before your first mock.');
    expect(close('2027-03-02', '2027-03-01')).toBe('you still finish before your exit exam.');
    expect(close('2027-05-15')).toBe('you finish on the day of your exit exam.');
    expect(close('2027-06-01')).toBe('you finish after your exit exam, on Tue 1 Jun.');
    expect(close('2027-06-03', '2027-06-01')).toBe('you still finish after your exit exam, on Thu 3 Jun.');
    expect(close('2027-05-01', '2027-06-01', { firstMock: null })).toBe('you finish before your exit exam.');
  });
});

describe('Rx’s sentence, case by case', () => {
  it('question 2: what the days hold, whatever they hold', () => {
    const q2 = (t: Partial<Told>) => lineOf(told({ step: 'minutes', ...t }))!.split(' You’d finish')[0];
    expect(q2({})).toBe('One topic on each of those 3 days.');
    expect(q2({ laid: [2, 2, 2] })).toBe('2 topics on each of those 3 days.');
    expect(q2({ laid: [1, 0, 1] })).toBe('2 topics over those 3 days.');
    expect(q2({ laid: [1, 0, 0] })).toBe('One topic over those 3 days.');
    expect(q2({ laid: [0, 0, 0] })).toBe('No new topic starts on those 3 days.');
    expect(q2({ minutes: [0, 0, 0], laid: [0, 0, 0] })).toBe('No reading on those 3 days.');
    expect(q2({ those: ['2026-12-15'], minutes: [15], laid: [1] })).toBe('One topic on that day.');
    expect(q2({ those: ['2026-12-15'], minutes: [0], laid: [0] })).toBe('No reading on that day.');
    expect(q2({ those: [], minutes: [], laid: [] })).toBe('You’d finish all 48 by Sat 26 Dec, the day before your first mock.');
    const few = (total: number) => lineOf(told({ step: 'minutes', those: [], minutes: [], laid: [], finish: { ...finish, total } }));
    expect([few(2), few(1)]).toEqual(['You’d finish both topics by Sat 26 Dec, the day before your first mock.', 'You’d finish your topic by Sat 26 Dec, the day before your first mock.']);
  });
  it('the preview: the same, in its own voice, and "nights" only when the doctor said nights', () => {
    const p = (t: Partial<Told>) => lineOf(told(t))!.split(' The rest')[0];
    expect(p({ noun: 'night' })).toBe('On those 3 nights you read one topic each.');
    expect(p({})).toBe('On those 3 days you read one topic each.');
    expect(p({ laid: [1, 0, 1] })).toBe('On those 3 days you read 2 topics.');
    expect(p({ laid: [0, 0, 0] })).toBe('No new topic starts on those 3 days.');
    expect(p({ those: ['2026-12-15'], minutes: [15], laid: [1], noun: 'night' })).toBe('On that night you read one topic.');
    // With no day to speak of there is no "rest": the topics are counted.
    expect(lineOf(told({ those: [], minutes: [], laid: [], changedDays: [] }))).toBe('19 topics move a day or two, and you still finish before your first mock.');
    expect(lineOf(told({ shifts: null }))).toBe('On those 3 days you read one topic each. No topic moves, and you still finish before your first mock.');
    expect(lineOf(told({ shifts: { count: 1, min: 1, max: 1 } }))).toBe('On those 3 days you read one topic each. 1 topic moves a day, and you still finish before your first mock.');
    expect(lineOf(told({ shifts: { count: 9, min: -2, max: -1 } }))).toBe('On those 3 days you read one topic each. The rest move a day or two earlier, and you still finish before your first mock.');
  });
  it('question 3: the days that stay, by what they are', () => {
    const q3 = (minutes: number[], more: Partial<Told> = {}) => lineOf(told({ step: 'first', those: minutes.map((_, n) => `2026-12-${15 + n}`), minutes, ...more }));
    expect(q3([15, 15, 15])).toBe('No change to the order. Your 3 short days stay as they are.');
    expect(q3([15, 15, 15], { noun: 'night' })).toBe('No change to the order. Your 3 short nights stay as they are.');
    expect(q3([0, 0])).toBe('No change to the order. Your 2 days off stay as they are.');
    expect(q3([45])).toBe('No change to the order. Your long day stays as it is.');
    expect(q3([0, 45])).toBe('No change to the order. Your 2 changed days stay as they are.');
    expect(q3([30, 30])).toBe('No change to the order.');
    expect(q3([15], { kind: 'same' })).toBe('No change to the order.');
    expect([kindOf([0], 30), kindOf([15, 15], 30), kindOf([45, 60], 30), kindOf([30], 30), kindOf([0, 15], 30)]).toEqual(['off', 'short', 'long', 'usual', 'mixed']);
  });
  it('nothing to apply: already so, more than free reading', () => {
    expect(lineOf(told({ kind: 'same' }))).toBe('Your weeks are like that already. Your plan stays as it is.');
    expect(lineOf(told({ kind: 'same', step: 'minutes', minutes: [0, 0, 0] }))).toBe('Those 3 days are off already. Your plan stays as it is.');
    expect(lineOf(told({ kind: 'same', step: 'minutes', those: ['2026-12-15'], minutes: [45] }))).toBe('That day is at 45 min already. Your plan stays as it is.');
    expect(lineOf(told({ kind: 'same', step: 'minutes', those: ['2026-12-15'], minutes: [60], laidAt: [30] }))).toBe('That day is at 60 min already, 30 min for now. Your plan stays as it is.');
    expect(lineOf(told({ kind: 'needsSubscription', over: { minutes: 45, limit: 30, freeMinutesPerDay: 0, daysSet: true }, those: [] }))).toBe('45 min needs a subscription. Your plan stays as it is.');
    const over = { minutes: 45, limit: 30, freeMinutesPerDay: 0, daysSet: false };
    expect(lineOf(told({ kind: 'needsSubscription', over, those: ['2026-12-20'] }))).toBe('45 min on that day needs a subscription. Your plan stays at 30 min a day.');
    expect(lineOf(told({ kind: 'needsSubscription', over, those: [] }))).toBe('45 min needs a subscription. Your plan stays at 30 min a day.');
  });
  it('days off after the path ends: already free, and Apply keeps them (D-75)', () => {
    const free = (changedDays: string[], more: Partial<Told> = {}) => lineOf(told({ free: true, shifts: null, changedDays, finish: { ...finish, after: finish.before }, ...more }));
    expect(free(['2026-12-28'])).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 Dec is already free. Apply keeps it off if your path runs longer.');
    expect(free(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'])).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already free. Apply keeps them off if your path runs longer.');
    expect(free(['2026-12-28', '2026-12-30', '2026-12-31'])).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 Dec and Wed 30 to Thu 31 Dec are already free. Apply keeps them off if your path runs longer.');
    expect(free(['2026-12-28', '2026-12-30', '2027-01-02', '2027-01-04'])).toBe('You finish all 48 by Thu 24 Dec, so those 4 days are already free. Apply keeps them off if your path runs longer.');
    expect(free(['2026-12-28', '2026-12-30', '2027-01-02', '2027-01-04'], { noun: 'night' })).toMatch(/so those 4 nights are already free\. Apply keeps them off/);
    // Only the preview has Apply: question 2 says the fact alone.
    expect(free(['2026-12-28'], { step: 'minutes' })).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 Dec is already free.');
    // Nothing unread, or no topics yet: nothing to move, and the days are kept all the same.
    const none = { ...finish, before: null, after: null };
    expect(free(['2026-12-28', '2026-12-29'], { finish: none })).toBe('You have read all 48, so nothing is left to move. Apply keeps those days off.');
    expect(free(['2026-12-28'], { finish: none, noun: 'night' })).toBe('You have read all 48, so nothing is left to move. Apply keeps that night off.');
    expect(free(['2026-12-28'], { finish: { ...none, total: 0 } })).toBe('Your path has no topics yet, so there is nothing to move. Apply keeps that day off.');
    expect(free(['2026-12-28'], { finish: none, step: 'minutes' })).toBe('You have read all 48, so nothing is left to move.');
    // Any other change with nothing unread (a longer day, a cleared one) is kept too.
    expect(lineOf(told({ shifts: null, finish: none }))).toBe('You have read all 48, so nothing is left to move. Apply keeps the change.');
  });
  it('the choice when days off cannot fit: against the mock, or against the exam', () => {
    expect(choiceLines(finish, '2027-01-10', '2026-12-26', 1, 'day')).toEqual({
      lead: 'Then you’d finish on Sun 10 Jan, 2 weeks after your first mock on Sun 27 Dec.',
      line: 'With 15 min on that day you’d finish on Sat 26 Dec, the day before your first mock. Which should I show you?',
    });
    expect(choiceLines(finish, '2027-01-10', '2026-12-27', 3, 'night').line).toBe('With 15 min on those nights you’d finish on Sun 27 Dec, the day of your first mock. Which should I show you?');
    // A first mock ten months off or more is said with its year, as every far day is.
    expect(choiceLines({ ...finish, today: '2026-01-15' }, '2027-01-10', '2026-12-26', 1, 'day').lead).toBe('Then you’d finish on Sun 10 Jan 2027, 2 weeks after your first mock on Sun 27 Dec 2026.');
    expect(choiceLines({ ...finish, firstMock: null }, '2027-05-20', '2027-05-12', 9, 'day')).toEqual({
      lead: 'Then you’d finish on Thu 20 May, 5 days after your exit exam on Sat 15 May.',
      line: 'With 15 min on those days you’d finish on Wed 12 May, 3 days before your exit exam. Which should I show you?',
    });
  });
});

describe('a week’s set days, in words', () => {
  const c = { today: TODAY, start: '2026-12-01', exam: '2027-05-15', dailyMinutes: 30, limit: null };
  const kept: StoredWeeks = { ...NO_WEEKS, days: [13, 15, 16, 17, 20, 21, 22].map((d) => ({ date: `2026-12-${d}`, minutes: d === 13 ? 0 : d === 20 ? 60 : 15 })) };
  it('names the runs that fall in the week, cut to it, and none for a week without', () => {
    const set = weekSetOf(settingsOf(kept, c), kept, { today: TODAY, dailyMinutes: 30, free: null });
    expect(set('2026-12-08', '2026-12-14')).toBe('off on Sun 13 Dec');
    expect(set('2026-12-15', '2026-12-21')).toBe('15 min on Tue 15 to Thu 17 Dec, 60 min on Sun 20 Dec and 1 more');
    expect(set('2026-12-22', '2026-12-28')).toBe('15 min on Tue 22 Dec');
    expect(set('2026-12-29', '2027-01-04')).toBeNull();
  });
  it('a day cut to the daily time is an ordinary day there too', () => {
    const set = weekSetOf(settingsOf(kept, c), kept, { today: TODAY, dailyMinutes: 30, free: { limit: 30, freeMinutesPerDay: 15 } });
    expect(set('2026-12-15', '2026-12-21')).toBe('15 min on Tue 15 to Thu 17 Dec, 15 min on Mon 21 Dec');
  });
});
