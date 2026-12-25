import { addDays, daysBetween, formatDayMonth, weekday, type DailyMinutes, type ThisWeek, type WeekDay, type WeekNote } from '@skillrx/contracts';
import { examTail, finishBy, gapWords } from './path-plan';
import type { Plan } from './planner';

export interface ThisWeekInput {
  /** The plan laid from today over the live notes (the same one Today's session comes from). */
  plan: Plan;
  today: string;
  start: string;
  exam: { name: string; date: string };
  dailyMinutes: DailyMinutes;
  /** The session's own note, which stands above the week and is not listed in it again; null without a session. */
  session: string | null;
  /** The set days in words, and the version of the doctor's settings. */
  weeksLine: string | null;
  weeksVersion: number;
  /** A day of other minutes than the daily time lies between today and the plan's finish. */
  setAhead: (finishBy: string) => boolean;
}

/** From this many notes the plan is said as "the book"; a shorter list (a subject still being written) is counted. */
export const BOOK_FROM = 100;
const whatOf = (total: number): string => (total >= BOOK_FROM ? 'the book' : total > 2 ? `all ${total} notes` : total === 2 ? 'both notes' : 'your note');

/**
 * The plan in one sentence (boards of ADR-0036): the pace, the finish, and what the finish is ahead of. "On pace" only
 * at the daily time, and when the finish comes by the exam; nothing on the first day, when there is no pace yet.
 */
export function weekLine(i: Pick<ThisWeekInput, 'plan' | 'today' | 'start' | 'exam' | 'dailyMinutes' | 'setAhead'>): string | null {
  const by = finishBy(i.plan, i.start);
  if (!by) return null;
  const set = i.setAhead(by);
  const pace = i.plan.onPace === false ? gapWords(i.plan.behind) : i.plan.onPace && !set && by <= i.exam.date ? 'On pace. ' : '';
  const how = set ? 'With your new weeks' : `At ${i.dailyMinutes} min a day`;
  return `${pace}${how} you finish ${whatOf(i.plan.queue.length)} on ${formatDayMonth(by, true)}${examTail(by, i.exam, i.today)}.`;
}

/**
 * This week on Today (ADR-0036): Monday to Sunday, as the seven days above it. What was read in it on this plan, what is
 * left today after the session's note, the next day that holds something (however far), and the rest of the week.
 * Null when there is nothing on the path.
 */
export function thisWeekOf(i: ThisWeekInput): ThisWeek | null {
  const { queue } = i.plan;
  if (!queue.length) return null;
  const today = daysBetween(i.start, i.today);
  const sunday = today + ((7 - weekday(i.today)) % 7);
  const monday = sunday - 6;
  const inWeek = queue.filter((t) => t.day >= Math.max(0, monday) && t.day <= sunday);
  const left = queue.filter((t) => !t.done && t.slug !== i.session).sort((a, b) => a.day - b.day);
  const note = (t: Plan['queue'][number]): WeekNote => ({ slug: t.slug, title: t.title, minutes: t.minutes });
  const days: WeekDay[] = [];
  for (const t of left) {
    if (t.day <= today) continue;
    const on = addDays(i.start, t.day);
    const last = days.at(-1);
    if (last?.on === on) last.notes.push(note(t));
    else days.push({ on, notes: [note(t)] });
  }
  const done: WeekDay[] = [];
  for (const t of inWeek.filter((q) => q.done).sort((a, b) => a.day - b.day)) {
    const on = addDays(i.start, t.day);
    const last = done.at(-1);
    if (last?.on === on) last.notes.push(note(t));
    else done.push({ on, notes: [note(t)] });
  }
  const [next = null, ...after] = days;
  const end = addDays(i.start, sunday);
  return {
    read: inWeek.filter((t) => t.done).length,
    total: inWeek.length,
    done,
    today: left.filter((t) => t.day <= today).map(note),
    next,
    rest: after.filter((d) => d.on <= end),
    line: weekLine(i),
    weeksLine: i.weeksLine,
    weeksVersion: i.weeksVersion,
  };
}
