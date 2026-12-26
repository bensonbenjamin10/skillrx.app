import { describe, expect, it } from 'vitest';
import { PREVIEW } from './preview.fixture';
import { dayInIndia, dayMonth, verdictOf } from './verdict';

const today = '2026-12-26';
const plan = { ...PREVIEW, live: { count: 100, line: '' } };

describe('what a daily time comes to', () => {
  it('fills every page for a plan done by the exam, and says how long before it', () => {
    const v = verdictOf(plan, 45, 'Medicine', today)!;
    expect(v).toMatchObject({ total: 100, read: 100, readBy: 'All read by 9 July 2027', aside: { left: false } });
    expect(v.text).toBe('Yes. At 45 minutes a day you finish all 100 Medicine notes 10 months before exit exam.');
    expect(v.aside.text).toBe('Exit exam: May 2028, the usual month');
  });
  it('leaves pages empty for a late one, in proportion to the days she has', () => {
    const v = verdictOf(plan, 15, 'Medicine', today)!;
    expect(v.read).toBe(86); // 506 of 585 days
    expect(v.text).toBe('Not all of it. At 15 minutes a day you read about 86 of 100 Medicine notes before exit exam.');
    expect(v.aside).toEqual({ left: true, text: 'Left over. You would finish on 2 August 2028' });
  });
  it('is nothing with no live notes, or for a time the server gave no finish for', () => {
    expect(verdictOf({ ...plan, live: { count: 0, line: '' } }, 45, 'Medicine', today)).toBeNull();
    expect(verdictOf(plan, 20, 'Medicine', today)).toBeNull();
  });
  it('names a day as it is in India, with the year only when it is another', () => {
    expect(dayInIndia('2026-12-25T19:00:00Z')).toBe(today);
    expect([dayMonth('2026-12-09', today), dayMonth('2027-01-02', today)]).toEqual(['9 December', '2 January 2027']);
  });
});
