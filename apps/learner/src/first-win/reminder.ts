import { canonicalTimeZone, INDIA_TIME_ZONE } from '@skillrx/contracts';

/** The board's quick picks ("6:30 am", "1 pm", "9 pm"); 9 pm is chosen to start with (board "First win"). */
export const QUICK_TIMES = ['06:30', '13:00', '21:00'] as const;
export const DEFAULT_TIME = '21:00';

/** "6:30 am", "1 pm", "9 pm" from "HH:MM"; the number and "am" never split across lines. */
export function timeLabel(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? `:${String(m).padStart(2, '0')}` : ''}\u00a0${h < 12 ? 'am' : 'pm'}`;
}

/** Rx's words on the first note done. */
export const winLine = (name: string | null): { line: string; strong: string } => {
  const strong = name ? `First note done, ${name.replace(/ /g, '\u00a0')}.` : 'First note done.';
  return { strong, line: `${strong} Same time tomorrow?` };
};

/** Moves "HH:MM" by `minutes`, wrapping round the day. */
export function shiftTime(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  const t = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/** The device's time zone, which the reminder time is in. India when the device does not say. */
export function deviceTimeZone(): string {
  try {
    return canonicalTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || INDIA_TIME_ZONE);
  } catch {
    return INDIA_TIME_ZONE;
  }
}

/**
 * Notifications off (board "States", Reminders · notifications off). Where the system has settings for the app it
 * points there; a browser has none to open, so it says where to allow them.
 */
export function notificationsOffCopy(hasSettings: boolean): { title: string; body: string } {
  return {
    title: "Notifications are off, so reminders can’t reach you",
    body: hasSettings
      ? 'Turn them on in Settings, or get your daily reminder on WhatsApp instead.'
      : 'Allow them for this site in your browser settings, or get your daily reminder on WhatsApp instead.',
  };
}
