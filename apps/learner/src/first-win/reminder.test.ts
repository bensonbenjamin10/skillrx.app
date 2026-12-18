import { describe, expect, it } from 'vitest';
import { notificationsOffCopy, shiftTime, timeLabel } from './reminder';

describe('reminder times', () => {
  it('reads as the board writes them', () => {
    expect(['06:30', '13:00', '21:00', '00:15', '12:00'].map(timeLabel).map((l) => l.replace('\u00a0', ' '))).toEqual(['6:30 am', '1 pm', '9 pm', '12:15 am', '12 pm']);
    expect(timeLabel('06:30')).toBe('6:30\u00a0am');
  });
  it('steps round the clock', () => {
    expect(shiftTime('23:45', 15)).toBe('00:00');
    expect(shiftTime('00:00', -15)).toBe('23:45');
    expect(shiftTime('21:00', 60)).toBe('22:00');
  });
  it("says notifications are off in the board’s words, and where to turn them on", () => {
    expect(notificationsOffCopy(true)).toEqual({
      title: "Notifications are off, so reminders can’t reach you",
      body: 'Turn them on in Settings, or get your daily reminder on WhatsApp instead.',
    });
    expect(notificationsOffCopy(false).body).toMatch(/browser settings/);
  });
});
