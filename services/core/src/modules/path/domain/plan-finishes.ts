import { DAILY_MINUTES, daysBetween, type DailyMinutes, type FinishAt, type PlanFinishes } from '@skillrx/contracts';
import { span } from './path-plan';
import { examPhrase } from './public-preview';

export interface PlanFinishesInput {
  today: string;
  exam: { name: string; date: string };
  dailyMinutes: DailyMinutes;
  freeMinutes: number;
  /** The planner's finish for a doctor who reads `minutes` a day from today; null with nothing left to read. */
  finishAt: (minutes: number) => string | null;
}

const before = (by: string, date: string): string => {
  const days = daysBetween(by, date);
  return days === 1 ? 'the day before' : `${span(days)} before`;
};
const late = (days: number): string => (days === 1 ? 'a day' : span(days));

/**
 * The Plans page's dates and words (docs/domains/path.md, "Her dates on the Plans page"). Pure; the dates come from the
 * planner. Free reading that ends before the exam is said to be enough, and nothing is then sold as needed.
 */
export function planFinishesOf(i: PlanFinishesInput): PlanFinishes | null {
  const at = (minutes: number): FinishAt | null => {
    const by = i.finishAt(minutes);
    return by === null ? null : { minutes, by, after: by > i.exam.date };
  };
  // Once the exam has come there is nothing to finish before.
  if (i.exam.date <= i.today) return null;
  const free = i.freeMinutes > 0 ? at(i.freeMinutes) : null;
  if (!free) return null;
  const more = DAILY_MINUTES.filter((m) => m > i.freeMinutes).flatMap((minutes) => {
    const f = at(minutes);
    return f ? [{ ...f, minutes }] : [];
  });
  if (!more.length) return null;

  const kind = free.by < i.exam.date ? 'enough' : i.dailyMinutes > i.freeMinutes ? 'short' : 'slow';
  // The least time that ends before the exam; her own time where she planned more than free reading, if it does.
  const fits = more.filter((m) => m.by < i.exam.date);
  const own = more.find((m) => m.minutes === i.dailyMinutes);
  const suggested = (own && (kind === 'enough' || own.by < i.exam.date) ? own : (fits.find((m) => m.minutes >= i.dailyMinutes) ?? fits.at(-1) ?? more.at(-1)!)).minutes;

  const exam = examPhrase(i.exam.name);
  // Under a title that names the exam, "it"; under the one that does not, the exam itself.
  const it = kind === 'short' ? exam : 'it';
  const lineAt = (m: (typeof more)[number]): string => {
    if (kind === 'enough') return `You finish ${before(free.by, i.exam.date)} it. A plan only lets you read more in a day.`;
    if (m.by === i.exam.date) return `At ${m.minutes} minutes you finish on the day of ${kind === 'short' ? exam : 'your exam'}.`;
    if (!m.after) return `At ${m.minutes} minutes you finish ${before(m.by, i.exam.date)} ${it}.`;
    const next = fits[0];
    const end = `Even ${m.minutes} minutes ends ${late(daysBetween(i.exam.date, m.by))} ${kind === 'short' ? `after ${exam}` : 'late'}.`;
    if (next) return `${end} ${next.minutes} gets you there.`;
    const sooner = daysBetween(m.by, free.by);
    return sooner > 0 ? `${end} That is ${late(sooner)} sooner than on free reading.` : end;
  };
  const title =
    kind === 'enough'
      ? `${i.freeMinutes} free minutes a day are enough for your exam`
      : kind === 'short'
        ? `Your plan is ${i.dailyMinutes} minutes a day. Free reading gives ${i.freeMinutes}`
        : `On ${i.freeMinutes} free minutes a day, you finish ${free.after ? 'after your exam' : 'on the day of your exam'}`;
  return { today: i.today, exam: i.exam, dailyMinutes: i.dailyMinutes, kind, title, free, withPlan: more.map((m) => ({ ...m, line: lineAt(m) })), suggested };
}
