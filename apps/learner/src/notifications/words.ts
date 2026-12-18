import { timeLabel } from '../first-win/reminder';

/** The rule the lede states under the reminder's own sentence (lean nudge plan; board NotifPhone). */
export const NUDGE_RULE = 'At most one nudge a day, and never between 10:30 pm and 7 am.';

/** Said where the channels are and in the lede when the reminder would reach her nowhere. */
export const NO_CHANNEL = 'Turn on WhatsApp or app notifications, or Rx can’t reach you.';
export const NO_CHANNEL_WEB = 'Turn on WhatsApp, or Rx can’t reach you here.';

/**
 * The screen's lede: what is saved, never an unsaved choice as if it were (the saved time, or what Save will do with a
 * pending change), or that nothing can reach her; then the rule.
 */
export function notificationsLede(saved: { time: string } | null, on: boolean, time: string, reaches = true): string {
  const first = !on
    ? saved
      ? 'Reminders will be off once you save.'
      : 'Reminders are off.'
    : !reaches
      ? 'Rx can’t reach you yet.'
      : saved && saved.time === time
        ? `Rx reminds you at ${timeLabel(time)}.`
        : `Rx will remind you at ${timeLabel(time)}.`;
  return `${first} ${NUDGE_RULE}`;
}

const DAY_MS = 86_400_000;

/** "HH:MM" of a moment, on the device's clock. */
function clock(at: Date): string {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

/**
 * The paused panel's title (board NotifPaused): "Paused until tomorrow, 9 pm", "Paused until Friday, 9 pm", in the
 * device's own day and clock. Six days or more names the date, so a week's pause never reads as today's weekday.
 * `now` for tests.
 */
export function pausedTitle(until: Date, now = new Date()): string {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(until) - start(now)) / DAY_MS);
  const day =
    days <= 0
      ? 'today'
      : days === 1
        ? 'tomorrow'
        : days < 6
          ? until.toLocaleDateString('en-GB', { weekday: 'long' })
          : until.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  return `Paused until ${day}, ${timeLabel(clock(until))}`;
}
