import type { PublicPathPreview } from '@skillrx/contracts';

export interface Verdict {
  /** The subject's live notes, one page each. */
  total: number;
  /** How many of them are read by the exam. */
  read: number;
  text: string;
  /** Under the filled pages. */
  readBy: string;
  /** Beside it: what the empty pages are, or, with none, the exam's month. `left`: it is about empty pages. */
  aside: { left: boolean; text: string };
}

const DAY = 86_400_000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number];
const daysFrom = (a: string, b: string): number => (Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY;
/** "10 April 2027", the same on the server and in any browser. */
export const longDate = (iso: string): string => `${parts(iso)[2]} ${monthOf(iso)}`;
const monthOf = (iso: string): string => `${MONTHS[parts(iso)[1] - 1]} ${parts(iso)[0]}`;
/** "10 April": this year's, and the year with any other. */
export const dayMonth = (iso: string, today: string): string => (iso.slice(0, 4) === today.slice(0, 4) ? `${parts(iso)[2]} ${MONTHS[parts(iso)[1] - 1]}` : longDate(iso));

/** The day it is in India at a moment ("2026-12-26"). */
export const dayInIndia = (at: string): string => new Date(Date.parse(at) + 5.5 * 3_600_000).toISOString().slice(0, 10);

const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
const span = (days: number): string => (days < 14 ? many(days, 'day') : days < 70 ? many(Math.round(days / 7), 'week') : many(Math.round(days / 30.4), 'month'));

/** The exam as a sentence says it: "your exit exam", "NEET PG". */
const EXAM_WORDS: Record<string, string> = { 'exit-exam': 'your exit exam', 'mbbs-prof': 'your university exam' };

/**
 * What a daily time comes to, from the server's own plan: does she finish every live note before her exam? Only the
 * count read by a late plan's exam day is worked out here, in proportion to the days she has of the days she needs.
 * Null while nothing is live for the subject, or for a daily time the server gave no finish for.
 */
export function verdictOf(p: PublicPathPreview, minutes: number, subject: string, today: string): Verdict | null {
  const finish = p.finishes.find((f) => f.minutes === minutes);
  const exam = p.options.exams.find((e) => e.id === p.chosen.examId);
  const total = p.live.count;
  if (!finish || !exam || total < 1) return null;
  const name = EXAM_WORDS[exam.id] ?? exam.name;
  const toExam = Math.max(0, daysFrom(today, p.chosen.targetDate));
  const toEnd = daysFrom(today, finish.by);
  if (finish.after) {
    const read = Math.min(total - 1, Math.floor((total * toExam) / toEnd));
    return {
      total,
      read,
      text: `Not all of it. At ${minutes} minutes a day you read about ${read} of ${total} ${subject} notes before ${name}.`,
      readBy: `Read by ${monthOf(p.chosen.targetDate)}`,
      aside: { left: true, text: `Left over. You would finish on ${longDate(finish.by)}` },
    };
  }
  const gap = Math.round(toExam - toEnd);
  const kind = exam.announcedDate === p.chosen.targetDate ? '' : exam.calendar.kind === 'months' ? ', the usual month' : ', if you sit it then';
  return {
    total,
    read: total,
    text: `Yes. At ${minutes} minutes a day you finish all ${total} ${subject} notes ${gap < 1 ? 'by' : `${span(gap)} before`} ${name}.`,
    readBy: `All read by ${longDate(finish.by)}`,
    aside: { left: false, text: `${name[0]!.toUpperCase()}${name.slice(1)}: ${monthOf(p.chosen.targetDate)}${kind}` },
  };
}
