import { addDays, daysBetween, formatDayMonth, type ThisWeek, type WeekDay } from '@skillrx/contracts';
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

/** The days a fold holds: "Sunday", "Sat and Sun", "Wed to Sun" for a run of three or more, else "Later this week". */
function daysWord(days: readonly WeekDay[]): string {
  const first = days[0]!.on;
  const last = days.at(-1)!.on;
  if (days.length === 1) return fullDay(first);
  if (days.length === 2) return `${dayName(first)} and ${dayName(last)}`;
  return daysBetween(first, last) === days.length - 1 ? `${dayName(first)} to ${dayName(last)}` : 'Later this week';
}

/** The fold's row: "Sat and Sun, 4 more notes". Null when nothing is left in the week. */
export function foldLabel(rest: readonly WeekDay[]): string | null {
  if (!rest.length) return null;
  const n = rest.reduce((sum, d) => sum + d.notes.length, 0);
  return `${daysWord(rest)}, ${n} more ${n === 1 ? 'note' : 'notes'}`;
}

/** "3 of 12 notes read": this week's. Null when the week holds none (all read, or the next note is weeks away). */
export const weekCount = (w: Pick<ThisWeek, 'read' | 'total'>): string | null => (w.total ? `${w.read} of ${w.total} ${w.total === 1 ? 'note' : 'notes'} read` : null);

/** With the whole path read: "All 512 notes read. Recall keeps them fresh." */
export const allRead = (total: number): string => (total === 1 ? 'Your note is read. Recall keeps it fresh.' : `All ${total} notes read. Recall keeps them fresh.`);
