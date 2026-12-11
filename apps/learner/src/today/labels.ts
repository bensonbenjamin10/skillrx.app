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

/** "Note · about 15 min · 3 checks inside". */
export function topicLine(t: TodayTopic, wide: boolean): string {
  const checks = t.checks ? ` · ${t.checks} ${t.checks === 1 ? 'check' : 'checks'} inside` : '';
  return `${wide ? 'Topic note' : 'Note'} · about ${t.minutes} min${wide ? ' for you' : ''}${checks}`;
}

/** "Mon"… for the web board, "M"… for the phone and tablet boards. */
export function dayLetter(iso: string, long: boolean): string {
  const d = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return (long ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'])[d]!;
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
