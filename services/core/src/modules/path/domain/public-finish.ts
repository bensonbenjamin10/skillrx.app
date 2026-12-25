import { addDays, daysBetween, formatDayMonth, weekday, type DailyMinutes, type PublicFinish, type PublicFinishAt } from '@skillrx/contracts';
import { span } from './path-plan';
import { examPhrase } from './public-preview';

/**
 * The finish of the plan a doctor sees before she signs up (ADR-0034; docs/domains/path.md, "The public preview"):
 * the day her last live note ends at her daily time, said always with its year, and, when that falls after her exam,
 * the least daily time on offer that finishes before it (strictly before: "finishes before it"). Pure; the days come from the planner.
 */
export interface FinishInput {
  today: string;
  exam: { name: string; date: string };
  dailyMinutes: DailyMinutes;
  /** The live notes she would read. */
  notes: number;
  /** The planner's last day (from 0, today) at a daily time; null with nothing to read. */
  finishDayAt: (minutes: DailyMinutes) => number | null;
  /** The daily times on offer, in order. */
  offered: readonly DailyMinutes[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "Sun 16 May 2027": the year always, since the finish can be more than a year away. */
export const finishDate = (iso: string): string => `${WEEKDAYS[weekday(iso)]} ${formatDayMonth(iso, true)}`;

/** Where each daily time on offer finishes (ADR-0042), by the same planner days as {@link finishOf}. Empty with nothing to read. */
export function finishesOf(i: Pick<FinishInput, 'today' | 'exam' | 'notes' | 'finishDayAt' | 'offered'>): PublicFinishAt[] {
  if (i.notes === 0) return [];
  return i.offered.flatMap((minutes) => {
    const day = i.finishDayAt(minutes);
    if (day === null) return [];
    const by = addDays(i.today, day);
    return [{ minutes, by, after: by > i.exam.date }];
  });
}

export function finishOf(i: FinishInput): PublicFinish | null {
  const day = i.finishDayAt(i.dailyMinutes);
  if (day === null || i.notes === 0) return null;
  const by = addDays(i.today, day);
  const exam = examPhrase(i.exam.name);
  const what = i.notes === 1 ? 'your one note' : `all ${i.notes} notes`;
  const gap = daysBetween(by, i.exam.date);
  const at = `At ${i.dailyMinutes} min a day you finish ${what}`;
  if (gap >= 0) {
    const tail = gap === 0 ? `the day of ${exam}` : gap === 1 ? `the day before ${exam}` : `${span(gap)} before ${exam}`;
    return { by, line: `${at} by ${finishDate(by)}, ${tail}.`, after: false, fits: null };
  }
  const late = -gap;
  const line = `${at} on ${finishDate(by)}, ${late === 1 ? 'the day' : span(late)} after ${exam}.`;
  const more = i.offered.find((m) => {
    if (m <= i.dailyMinutes) return false;
    const d = i.finishDayAt(m);
    return d !== null && addDays(i.today, d) < i.exam.date;
  });
  return { by, line, after: true, fits: more ? { minutes: more, line: 'finishes before it' } : null };
}
