import { describe, expect, it } from 'vitest';
import { pauseEnd } from './pause';

const IST = 'Asia/Kolkata';
const at = (iso: string) => new Date(iso);

describe('pauseEnd', () => {
  it('ends at her reminder time, the first one at least a day away', () => {
    // 2:30 pm IST: today's 9 pm is skipped, tomorrow's 9 pm comes.
    expect(pauseEnd(at('2026-12-19T09:00:00Z'), 'day', IST, '21:00').toISOString()).toBe('2026-12-20T15:30:00.000Z');
    // 10 pm IST, after today's: tomorrow's is inside the day, the one after comes.
    expect(pauseEnd(at('2026-12-19T16:30:00Z'), 'day', IST, '21:00').toISOString()).toBe('2026-12-21T15:30:00.000Z');
    // Exactly a day before a reminder: that reminder comes.
    expect(pauseEnd(at('2026-12-19T15:30:00Z'), 'day', IST, '21:00').toISOString()).toBe('2026-12-20T15:30:00.000Z');
  });
  it('a week: the reminder at least seven days away', () => {
    expect(pauseEnd(at('2026-12-19T09:00:00Z'), 'week', IST, '06:30').toISOString()).toBe('2026-12-27T01:00:00.000Z');
  });
  it('a reminder after midnight belongs to the night that ends the reading day', () => {
    // 1 am IST reminder, paused at noon IST on the 19th: the first 1 am a day away is the 21st, 1 am IST.
    expect(pauseEnd(at('2026-12-19T06:30:00Z'), 'day', IST, '01:00').toISOString()).toBe('2026-12-20T19:30:00.000Z');
  });
  it('with no reminder, a day on rounded up to the hour on her clock', () => {
    expect(pauseEnd(at('2026-12-19T09:17:00Z'), 'day', IST, null).toISOString()).toBe('2026-12-20T09:30:00.000Z');
    expect(pauseEnd(at('2026-12-19T09:30:00Z'), 'day', IST, null).toISOString()).toBe('2026-12-20T09:30:00.000Z');
  });
});
