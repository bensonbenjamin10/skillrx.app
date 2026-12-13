import { describe, expect, it } from 'vitest';
import { daysLeft, dueOf } from './erasure';

const at = (iso: string) => new Date(iso);

describe('when a request to delete an account falls due', () => {
  it('counts the window from the doctor\'s own date, late in the evening in India', () => {
    // 23:30 IST on 13 Dec is 18:00 UTC on 13 Dec; half an hour later it is the 14th in India.
    expect(dueOf(at('2026-12-13T18:00:00Z'), 'Asia/Kolkata', 30).dueOn).toBe('2027-01-12');
    expect(dueOf(at('2026-12-13T18:30:00Z'), 'Asia/Kolkata', 30).dueOn).toBe('2027-01-13');
  });

  it('counts it from the local date west of UTC too, where the day is still yesterday', () => {
    // 02:00 UTC on 14 Dec is 18:00 on 13 Dec in Los Angeles.
    expect(dueOf(at('2026-12-14T02:00:00Z'), 'America/Los_Angeles', 30).dueOn).toBe('2027-01-12');
  });

  it('a zone it does not know is India', () => {
    expect(dueOf(at('2026-12-13T18:30:00Z'), 'Mars/Olympus', 30).dueOn).toBe('2027-01-13');
  });

  it('never erases before the date has begun everywhere: 12:00 UTC of it', () => {
    const due = dueOf(at('2026-12-13T08:00:00Z'), 'Asia/Kolkata', 30);
    expect(due.eraseAfter.toISOString()).toBe('2027-01-12T12:00:00.000Z');
    // In the latest zone on earth it is then midnight at the start of the date; in India it is 17:30 of the date.
    for (const zone of ['Etc/GMT+12', 'Pacific/Honolulu', 'America/Los_Angeles', 'Asia/Kolkata', 'Pacific/Kiritimati'])
      expect(daysLeft(due.dueOn, due.eraseAfter, zone), zone).toBe(0);
    expect(daysLeft(due.dueOn, new Date(due.eraseAfter.getTime() - 1), 'Etc/GMT+12')).toBe(1);
  });

  it('with no window the date is today and the erasure may start now', () => {
    const now = at('2026-12-13T18:30:00Z');
    expect(dueOf(now, 'Asia/Kolkata', 0)).toEqual({ dueOn: '2026-12-14', eraseAfter: now });
  });
});

describe('the days left to keep the account', () => {
  const dueOn = '2027-01-12';
  it('counts in the zone the doctor is in now', () => {
    expect(daysLeft(dueOn, at('2026-12-13T08:00:00Z'), 'Asia/Kolkata')).toBe(30);
    expect(daysLeft(dueOn, at('2027-01-10T08:00:00Z'), 'Asia/Kolkata')).toBe(2);
    // 19:00 UTC on the 10th: the 11th in India ("Last day to keep it"), still the 10th in Los Angeles.
    expect(daysLeft(dueOn, at('2027-01-10T19:00:00Z'), 'Asia/Kolkata')).toBe(1);
    expect(daysLeft(dueOn, at('2027-01-10T19:00:00Z'), 'America/Los_Angeles')).toBe(2);
  });

  it('is 0 on the date itself and never below it', () => {
    expect(daysLeft(dueOn, at('2027-01-12T03:00:00Z'), 'Asia/Kolkata')).toBe(0);
    expect(daysLeft(dueOn, at('2027-01-20T03:00:00Z'), 'Asia/Kolkata')).toBe(0);
  });
});
