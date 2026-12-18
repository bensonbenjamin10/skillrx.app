import { describe, expect, it } from 'vitest';
import { notificationsLede, pausedTitle } from './words';

describe('notificationsLede', () => {
  it('says what is saved, or what Save will do, then the one-a-day rule', () => {
    const rule = 'At most one nudge a day, and never between 10:30 pm and 7 am.';
    expect(notificationsLede({ time: '21:00' }, true, '21:00')).toBe(`Rx reminds you at 9\u00a0pm. ${rule}`);
    expect(notificationsLede({ time: '21:00' }, true, '06:30')).toBe(`Rx will remind you at 6:30\u00a0am. ${rule}`);
    expect(notificationsLede(null, true, '21:00')).toBe(`Rx will remind you at 9\u00a0pm. ${rule}`);
    expect(notificationsLede({ time: '21:00' }, false, '21:00')).toBe(`Reminders will be off once you save. ${rule}`);
    expect(notificationsLede(null, false, '21:00')).toBe(`Reminders are off. ${rule}`);
    expect(notificationsLede({ time: '21:00' }, true, '21:00', false)).toBe(`Rx can’t reach you yet. ${rule}`);
  });
});

describe('pausedTitle', () => {
  const now = new Date(2026, 11, 19, 21, 0); // Saturday 19 Dec, 9 pm on the device's clock
  it('names today, tomorrow, the weekday or, a week on, the date, and the time', () => {
    expect(pausedTitle(new Date(2026, 11, 19, 23, 30), now)).toBe('Paused until today, 11:30\u00a0pm');
    expect(pausedTitle(new Date(2026, 11, 20, 21, 0), now)).toBe('Paused until tomorrow, 9\u00a0pm');
    expect(pausedTitle(new Date(2026, 11, 23, 21, 0), now)).toBe('Paused until Wednesday, 9\u00a0pm');
    expect(pausedTitle(new Date(2026, 11, 26, 21, 0), now)).toBe('Paused until Sat 26 Dec, 9\u00a0pm');
  });
});
