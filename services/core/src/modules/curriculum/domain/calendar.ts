import { addMonths, daysBetween } from '@skillrx/contracts';
import type { ExamDef } from './catalogue';

/** A path needs at least this long, so "the next sitting" is never next week. */
const MIN_LEAD_DAYS = 30;
/** Usual dates are placed mid-month: the month is what is known, not the day. */
const NOMINAL_DAY = 15;

/**
 * The date a doctor's batch usually sits this exam, from `today` (India date). An announced date wins while it is
 * still ahead. A months calendar gives the next listed month at least a month away; a residency exit exam adds a
 * cycle for a first-year resident (year 1 sits two Mays ahead, years 2 and 3 the next one). A rolling exam is
 * `leadMonths` ahead. The doctor can always change it.
 */
export function usualDate(exam: ExamDef, today: string, residencyYear: number | null): string {
  if (exam.announcedDate && daysBetween(today, exam.announcedDate) > 0) return exam.announcedDate;
  const cal = exam.calendar;
  if (cal.kind === 'rolling') return addMonths(today, cal.leadMonths, NOMINAL_DAY);
  let next = '';
  for (let ahead = 0; ahead <= 24 && !next; ahead++) {
    const candidate = addMonths(today, ahead, NOMINAL_DAY);
    const month = Number(candidate.slice(5, 7));
    if (cal.months.includes(month) && daysBetween(today, candidate) >= MIN_LEAD_DAYS) next = candidate;
  }
  const extraCycles = exam.residencyBatch && residencyYear ? Math.max(0, 2 - residencyYear) : 0;
  return extraCycles ? addMonths(next, 12 * extraCycles, NOMINAL_DAY) : next;
}
