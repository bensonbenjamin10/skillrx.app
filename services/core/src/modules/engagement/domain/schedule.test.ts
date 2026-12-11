import { describe, expect, it } from 'vitest';
import { dueReminder, LATE_MS, reminderInstant, wallClockInstant, windowTimes } from './schedule';

const at = (iso: string) => new Date(iso);
const MIN = 60_000;

describe('wallClockInstant', () => {
  it('reads a wall clock in the zone: India, and a zone behind UTC', () => {
    expect(wallClockInstant('2026-12-11', '21:00', 'Asia/Kolkata').toISOString()).toBe('2026-12-11T15:30:00.000Z');
    expect(wallClockInstant('2026-12-10', '21:00', 'America/Los_Angeles').toISOString()).toBe('2026-12-11T05:00:00.000Z');
  });
  it('across daylight saving: a time the clocks jump over is the moment after the jump; a doubled time is the first', () => {
    expect(wallClockInstant('2026-03-08', '21:00', 'America/New_York').toISOString()).toBe('2026-03-09T01:00:00.000Z');
    expect(wallClockInstant('2026-03-07', '21:00', 'America/New_York').toISOString()).toBe('2026-03-08T02:00:00.000Z');
    expect(wallClockInstant('2026-03-08', '02:30', 'America/New_York').toISOString()).toBe('2026-03-08T07:30:00.000Z');
    expect(wallClockInstant('2026-11-01', '01:30', 'America/New_York').toISOString()).toBe('2026-11-01T05:30:00.000Z');
  });
});

describe('reminderInstant', () => {
  it('a time before 6 am belongs to the night that ends the reading day', () => {
    expect(reminderInstant('2026-12-11', '05:30', 'Asia/Kolkata').toISOString()).toBe('2026-12-12T00:00:00.000Z');
    expect(reminderInstant('2026-12-11', '06:00', 'Asia/Kolkata').toISOString()).toBe('2026-12-11T00:30:00.000Z');
  });
});

describe('dueReminder', () => {
  it('India, 9 pm: due from 9 pm for two hours, on that reading day', () => {
    expect(dueReminder(at('2026-12-11T15:29:59Z'), '21:00', 'Asia/Kolkata')).toBeNull();
    expect(dueReminder(at('2026-12-11T15:30:00Z'), '21:00', 'Asia/Kolkata')).toEqual({ readingDay: '2026-12-11', dueAt: at('2026-12-11T15:30:00Z') });
    expect(dueReminder(at('2026-12-11T17:29:00Z'), '21:00', 'Asia/Kolkata')?.readingDay).toBe('2026-12-11');
    expect(dueReminder(at('2026-12-11T17:30:00Z'), '21:00', 'Asia/Kolkata')).toBeNull();
  });
  it('a zone behind UTC: 9 pm in Los Angeles is the next UTC date, still the doctor’s own reading day', () => {
    expect(dueReminder(at('2026-12-11T05:10:00Z'), '21:00', 'America/Los_Angeles')).toEqual({ readingDay: '2026-12-10', dueAt: at('2026-12-11T05:00:00Z') });
    expect(dueReminder(at('2026-12-11T04:59:00Z'), '21:00', 'America/Los_Angeles')).toBeNull();
  });
  it('on the day the clocks go forward, 9 pm is 9 pm on the new offset', () => {
    expect(dueReminder(at('2026-03-09T01:00:00Z'), '21:00', 'America/New_York')?.readingDay).toBe('2026-03-08');
    expect(dueReminder(at('2026-03-09T00:30:00Z'), '21:00', 'America/New_York')).toBeNull();
  });
  it('late at night: 11:30 pm is still due at 1 am, on the reading day that began the evening before', () => {
    expect(dueReminder(at('2026-12-11T19:30:00Z'), '23:30', 'Asia/Kolkata')).toEqual({ readingDay: '2026-12-11', dueAt: at('2026-12-11T18:00:00Z') });
  });
  it('the late window never crosses into the next reading day (6 am)', () => {
    expect(dueReminder(at('2026-12-12T00:05:00Z'), '05:30', 'Asia/Kolkata')?.readingDay).toBe('2026-12-11');
    expect(dueReminder(at('2026-12-12T00:35:00Z'), '05:30', 'Asia/Kolkata')).toBeNull();
  });
  it('a missed window (server down) is sent up to two hours late, never later', () => {
    const dueAt = at('2026-12-11T15:30:00Z').getTime();
    expect(dueReminder(new Date(dueAt + LATE_MS - MIN), '21:00', 'Asia/Kolkata')).not.toBeNull();
    expect(dueReminder(new Date(dueAt + LATE_MS), '21:00', 'Asia/Kolkata')).toBeNull();
  });
});

describe('windowTimes', () => {
  it('lists the zone’s wall-clock minutes over the late window, which hold every time that can be due', () => {
    const times = windowTimes(at('2026-12-11T15:30:00Z'), 'Asia/Kolkata');
    expect(times).toContain('21:00');
    expect(times).toContain('19:01');
    expect(times).not.toContain('21:01');
    expect(times.length).toBeGreaterThanOrEqual(120);
  });
});
