import { addDays, daysBetween, formatDayMonth, type ThisWeek } from '@skillrx/contracts';
import { dayName } from './labels';

/** The words of Today's week card (ADR-0036). Pure: every count, day and sentence behind them is the server's. */

const FULL: Record<string, string> = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
export const fullDay = (iso: string): string => FULL[dayName(iso)]!;

/** "Jaundice: where the block is" as a row's title and the line under it; a title with no colon has no line. */
export function titleParts(title: string): { title: string; sub: string | null } {
  const at = title.indexOf(': ');
  if (at <= 0) return { title, sub: null };
  const sub = title.slice(at + 2).trim();
  if (!sub) return { title, sub: null };
  // A word with its own capitals or digits stays as written: "eGFR", "pH", never "EGFR".
  const word = /^\S+/.exec(sub)![0];
  return { title: title.slice(0, at), sub: /[A-Z\d]/.test(word.slice(1)) ? sub : sub[0]!.toUpperCase() + sub.slice(1) };
}

/** The heading over a day's notes: "Tomorrow", "Saturday", and with its date once a week or more away ("Mon 4 Jan"). */
export function dayHead(on: string, today: string): string {
  if (on === addDays(today, 1)) return 'Tomorrow';
  return daysBetween(today, on) < 7 ? fullDay(on) : `${dayName(on)} ${formatDayMonth(on)}`;
}

/** "3 of 12 notes read": this week's. Null when the week holds none (all read, or the next note is weeks away). */
export const weekCount = (w: Pick<ThisWeek, 'read' | 'total'>): string | null => (w.total ? `${w.read} of ${w.total} ${w.total === 1 ? 'note' : 'notes'} read` : null);

/** With the whole path read: "All 512 notes read. Recall keeps them fresh." */
export const allRead = (total: number): string => (total === 1 ? 'Your note is read. Recall keeps it fresh.' : `All ${total} notes read. Recall keeps them fresh.`);
