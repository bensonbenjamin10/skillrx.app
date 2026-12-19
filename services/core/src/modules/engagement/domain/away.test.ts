import { describe, expect, it } from 'vitest';
import { awayDays, daysSince, lastSeen, reminderStopped } from './away';

const IST = 'Asia/Kolkata';
/** 10:00 IST on a date. */
const at = (date: string, hhmm = '10:00') => new Date(`${date}T${hhmm}:00+05:30`);

describe('away', () => {
  it('counts each reading day after the last one she was seen, today included', () => {
    expect(awayDays(at('2026-12-10'), IST, '2026-12-10')).toBe(0);
    expect(awayDays(at('2026-12-10'), IST, '2026-12-11')).toBe(1);
    expect(awayDays(at('2026-12-10'), IST, '2026-12-17')).toBe(7);
    expect(reminderStopped(awayDays(at('2026-12-10'), IST, '2026-12-17'))).toBe(false);
    expect(reminderStopped(awayDays(at('2026-12-10'), IST, '2026-12-18'))).toBe(true);
  });
  it('a day she set off is never a day away', () => {
    expect(awayDays(at('2026-12-10'), IST, '2026-12-18', new Set(['2026-12-13', '2026-12-14']))).toBe(6);
  });
  it('reads the day she was seen in her zone, turning at 4 am: 2 am belongs to the evening before', () => {
    expect(awayDays(at('2026-12-11', '02:00'), IST, '2026-12-11')).toBe(1);
    expect(awayDays(at('2026-12-11', '05:00'), IST, '2026-12-11')).toBe(0);
  });
  it('never seen is not away; the count stops at 31', () => {
    expect(awayDays(null, IST, '2026-12-11')).toBe(0);
    expect(awayDays(at('2025-01-01'), IST, '2026-12-11')).toBe(31);
  });
  it('days since includes days off; lastSeen takes the latest moment', () => {
    expect(daysSince(at('2026-12-10'), IST, '2026-12-18')).toBe(8);
    expect(daysSince(at('2026-12-18'), IST, '2026-12-18')).toBe(0);
    expect(lastSeen(null, at('2026-12-10'), undefined, at('2026-12-12'))).toEqual(at('2026-12-12'));
    expect(lastSeen(null, undefined)).toBeNull();
  });
});
