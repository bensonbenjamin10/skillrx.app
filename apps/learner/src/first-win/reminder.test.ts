import { describe, expect, it } from 'vitest';
import { notificationsOffCopy, reminderLede, shiftTime, timeLabel } from './reminder';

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
  it("says notifications are off in the board's words, and where to turn them on", () => {
    expect(notificationsOffCopy(true)).toEqual({
      title: "Notifications are off, so reminders can't reach you.",
      body: 'Turn them on in Settings, or get your daily recall on WhatsApp instead.',
    });
    expect(notificationsOffCopy(false).body).toMatch(/browser settings/);
  });
});

describe('the reminder screen lede', () => {
  it('names the saved time, and a pending one as what will happen', () => {
    const say = (...a: Parameters<typeof reminderLede>) => reminderLede(...a).replace('\u00a0', ' ');
    expect(say({ time: '21:00' }, true, '21:00')).toBe('Rx reminds you at 9 pm.');
    expect(say({ time: '21:00' }, true, '06:30')).toBe('Rx will remind you at 6:30 am.');
    expect(say(null, true, '21:00')).toBe('Rx will remind you at 9 pm.');
    expect(say({ time: '21:00' }, false, '21:00')).toBe('Reminders will be off once you save.');
    expect(say(null, false, '21:00')).toBe('Reminders are off.');
  });
});
