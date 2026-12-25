import { addDays, daysBetween, type DailyMinutes, type PathNote, type PathPlan, type PathWeek } from '@skillrx/contracts';
import { standing, todaySlugOf, type ShelfEntry } from './library';
import { inOrder, type PlanMap } from './plan-map';
import type { Plan } from './planner';
import { firstMockAhead } from './preview';
import { examWord } from './today';
import { dayFar } from './weeks-view';

export interface PathPlanInput {
  /** The plan laid over the live notes of the doctor's textbook (the same one Today reads). */
  plan: Plan;
  /** The live topic map of the subject's books, for their parts; null when nothing is published. */
  map: PlanMap | null;
  /** The doctor's dates: today, the day the plan started, and the week of the plan today falls in. */
  today: string;
  start: string;
  week: number;
  exam: { id: string; name: string; date: string };
  dailyMinutes: DailyMinutes;
  /** The doctor's state in the notes they touched (learning's shelf). */
  shelf: readonly ShelfEntry[];
  /** The doctor's set days and what they asked to read first, as the Path shows them; absent or null: none. */
  yourWeeks?: PathPlan['yourWeeks'];
  /** A day of other minutes than the daily time lies between today and the plan's finish. */
  setAhead?: (finishBy: string) => boolean;
  /** The words for the set days of a week of the plan (`PathWeek.set`); absent: no day is set. */
  setIn?: (from: string, to: string) => string | null;
}

/** In digits, as every other number on the Path is (design pass on PR 67). */
const count = (n: number, unit: string): string => `${n} ${unit}${n === 1 ? '' : 's'}`;

/**
 * A stretch of days as a doctor says it: "3 days", "1 week", "10 days", "2 weeks", "about 4 months". Under two weeks
 * it is said in weeks only within a day of a whole one (13 days is "2 weeks"; 11 days is "11 days", never
 * "2 weeks"); from two weeks on, to the nearest week.
 */
export function span(days: number): string {
  const weeks = Math.round(days / 7);
  if (days < 7 || (days < 14 && Math.abs(days - weeks * 7) > 1)) return count(Math.max(1, days), 'day');
  if (days < 63) return count(weeks, 'week');
  return `about ${count(Math.round(days / 30), 'month')}`;
}


/**
 * The day the last unread topic ends on in the plan, which lays what is left from today at the daily time (after what
 * was read today). It moves with the doctor: reading ahead brings it in, a gap pushes it out. Null: none left.
 */
export const finishBy = (p: Plan, start: string): string | null => (p.finishDay === null ? null : addDays(start, p.finishDay));

const before = (days: number): string => (days === 1 ? 'the day' : span(days));

/** What the finish is ahead of: ", about 9 months before your exit exam", the day itself, or that it comes after. */
export function examTail(finish: string, exam: { name: string; date: string }, today: string): string {
  const name = examWord(exam.name);
  if (finish < exam.date) return `, ${before(daysBetween(finish, exam.date))} before your ${name}`;
  return finish === exam.date ? `, the day of your ${name}` : `, after your ${name} on ${dayFar(exam.date, today)}`;
}

/** "You are 5 topics behind the plan. ", or nothing while on pace. */
export const gapWords = (behind: number): string => (behind > 0 ? `You are ${behind} ${behind === 1 ? 'topic' : 'topics'} behind the plan. ` : '');

/**
 * Rx's one line on the pace: the daily time (or "With your new weeks", when a day laid at other minutes lies between
 * today and the finish), when the reading ends, and what that date is ahead of (the first mock while it is still ahead, else the
 * exam), with the gap first when the doctor is behind. Only the planner's numbers, so it is never more than the plan
 * knows.
 */
export function paceLine(i: { dailyMinutes: number; total: number; finishBy: string | null; today: string; firstMock: string | null; exam: { name: string; date: string }; behind: number; weeks?: boolean }): string | null {
  if (!i.finishBy) return null;
  const tail = i.firstMock && i.finishBy < i.firstMock ? `, ${before(daysBetween(i.finishBy, i.firstMock))} before your first mock` : examTail(i.finishBy, i.exam, i.today);
  const gap = gapWords(i.behind);
  const what = i.total === 1 ? 'your topic' : i.total === 2 ? 'both topics' : `all ${i.total}`;
  // With a day laid at other minutes between today and the finish, the daily time alone does not give the date.
  return `${gap}${i.weeks ? 'With your new weeks' : `At ${i.dailyMinutes} min a day`} you finish ${what} by ${dayFar(i.finishBy, i.today)}${tail}.`;
}

/** The path's topics by the book's part, in book order; chapters with no part set make one group, last. */
export function partsOf(map: PlanMap | null, p: Plan): PathPlan['parts'] {
  const done = new Set(p.queue.filter((t) => t.done).map((t) => t.slug));
  const parts = new Map<string | null, { read: number; total: number }>();
  for (const c of [...(map?.chapters ?? [])].sort(inOrder)) {
    if (!c.topics.length) continue;
    const part = parts.get(c.part) ?? { read: 0, total: 0 };
    part.total += c.topics.length;
    part.read += c.topics.filter((t) => done.has(t.slug)).length;
    parts.set(c.part, part);
  }
  return [...parts.entries()].sort(([a], [b]) => Number(a === null) - Number(b === null)).map(([title, n]) => ({ title, ...n }));
}

/**
 * The plan's weeks (see `PathWeek` in the contracts), by each topic's day in the plan: a topic that was read sits in
 * the week the doctor read it, an unread one in the week the plan lays it in from today. So no week before this one
 * holds anything unread, and this week holds what was read in it and what is laid on its days still to come. A topic
 * read on an earlier plan (before the last switch) is in no week: counted in `before`.
 *
 * A week with nothing in it is a step only when something was owed in it: a past week at whose end the doctor was a
 * topic or more behind (the planner's `behindAt`). So a doctor who was ahead, or who has read everything, or whose
 * notes were published later, is never told "Nothing read" for a week that asked nothing of them.
 */
export function weeksOf(i: Pick<PathPlanInput, 'plan' | 'start' | 'week' | 'shelf' | 'setIn'>): { weeks: PathWeek[]; before: number } {
  const p = i.plan;
  const shelf = new Map(i.shelf.map((s) => [s.slug, s] as const));
  const todaySlug = todaySlugOf(p);
  const byWeek = new Map<number, Plan['queue']>();
  let before = 0;
  for (const t of p.queue) {
    if (t.day < 0) {
      before += 1;
      continue;
    }
    const week = Math.floor(t.day / 7) + 1;
    byWeek.set(week, [...(byWeek.get(week) ?? []), t]);
  }
  // When `week` ended, the days gone by had asked for a topic the doctor had not read.
  const owed = (week: number): boolean => (p.behindAt[week * 7 - 1] ?? 0) > 0;
  const weeks: PathWeek[] = [];
  for (let week = 1; week <= Math.max(i.week, ...byWeek.keys()); week += 1) {
    const topics = byWeek.get(week) ?? [];
    // A week ahead with nothing placed in it (a long topic runs through it) is not a step on the rail; nor is this
    // week once everything is read, nor a past week that owed nothing.
    if (!topics.length && (week >= i.week || !owed(week))) continue;
    const from = addDays(i.start, (week - 1) * 7);
    const to = addDays(from, 6);
    weeks.push({
      week,
      from,
      to,
      when: week < i.week ? 'past' : week === i.week ? 'here' : 'ahead',
      read: topics.filter((t) => t.done).length,
      total: topics.length,
      // An unread note carries the day the plan lays it on (two can share today).
      notes: topics.map((t): PathNote => ({ slug: t.slug, title: t.title, chapter: t.chapter, ...standing(t, t.minutes, shelf.get(t.slug), todaySlug), on: t.done ? null : addDays(i.start, t.day), readOn: t.done ? addDays(i.start, t.day) : null })),
      set: week < i.week ? null : (i.setIn?.(from, to) ?? null),
    });
  }
  return { weeks, before };
}

/** Assembles the Path (R1-37) from the plan. */
export function pathPlanFrom(i: PathPlanInput): PathPlan {
  const p = i.plan;
  const firstMock = firstMockAhead(i.start, i.today, i.exam.date);
  const by = finishBy(p, i.start);
  const behind = p.onPace === false ? p.behind : 0;
  const { weeks, before } = p.queue.length ? weeksOf(i) : { weeks: [], before: 0 };
  return {
    status: p.status,
    date: i.today,
    exam: { ...i.exam, daysLeft: Math.max(0, daysBetween(i.today, i.exam.date)) },
    dailyMinutes: i.dailyMinutes,
    onPace: p.onPace,
    behind,
    topicsRead: p.finishedCount,
    topicsTotal: p.queue.length,
    percent: p.queue.length ? Math.floor((p.finishedCount / p.queue.length) * 100) : 0,
    finishBy: by,
    firstMock,
    line: paceLine({ dailyMinutes: i.dailyMinutes, total: p.queue.length, finishBy: by, today: i.today, firstMock, exam: i.exam, behind, weeks: by !== null && !!i.setAhead?.(by) }),
    week: i.week,
    before,
    weeks,
    yourWeeks: i.yourWeeks ?? null,
    parts: partsOf(i.map, p),
  };
}
