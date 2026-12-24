import { formatMonthYear, type Today, type TodayTopic } from '@skillrx/contracts';

/** "Good morning", "Good afternoon" or "Good evening" by the device's clock, with the doctor's name when we have it. */
export function greeting(hour: number, name: string | null): string {
  const part = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name}` : part;
}

/** "508 days", "1 day", "Exam day". */
export const countdown = (days: number): string => (days === 0 ? 'Exam day' : `${days} ${days === 1 ? 'day' : 'days'}`);

/** "your exit exam, May 2028" (the exam's name as a doctor says it: "Exit exam" reads "exit exam"). */
export function examPhrase(exam: Today['exam']): string {
  const name = /^[A-Z][a-z]/.test(exam.name) ? exam.name[0]!.toLowerCase() + exam.name.slice(1) : exam.name;
  return `your ${name}, ${formatMonthYear(exam.date)}`;
}

/** "Note · about 15 min · 3 checks inside", the same words on every size. */
export function topicLine(t: TodayTopic): string {
  const checks = t.checks ? ` · ${t.checks} ${t.checks === 1 ? 'check' : 'checks'} inside` : '';
  return `Note · about ${t.minutes} min${checks}`;
}

/** "Mon"… "Sun" on every size: seven of them fit a phone's week, and a lone "T" or "S" is ambiguous. */
export function dayName(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]!;
}

/** "Thursday, 10 December" for the web header. */
export function longDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
}

/** The segment's short name for the chip ("Resident"). */
export const SEGMENT_LABEL: Record<string, string> = { mbbs: 'MBBS', pg: 'PG aspirant', resident: 'Resident', practice: 'Clinical practice' };

const NBSP = '\u00A0';

/**
 * "Your path began on Friday." under the week while some of its days come before the path's first day; "Your path
 * begins today." on that first day.
 */
export function beganLine(days: Today['week']['days'], today: string): string | null {
  const first = days.find((d) => !d.before);
  if (!first || first === days[0]) return null;
  if (first.date === today) return 'Your path begins today.';
  // Read on before it began: a goal switched mid-week laid a new path.
  const full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(`${first.date}T00:00:00Z`).getUTCDay()]!;
  return `Your ${days.some((d) => d.before && d.active) ? 'new path' : 'path'} began on ${full}.`;
}

/** A sentence whose last two words stay on one line, so it never wraps to a single word ("… so it comes first."). */
export const lastWordsTogether = (text: string): string => text.replace(/ (\S+)$/, `${NBSP}$1`);
