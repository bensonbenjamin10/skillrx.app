import { addDays, daysBetween, formatDayMonth, type BookToc, type DailyMinutes, type PathNote, type PathPlan, type PathWeek } from '@skillrx/contracts';
import { standing, todaySlugOf, type ShelfEntry } from './library';
import { schedule, type Plan } from './planner';
import { firstMockFrom } from './preview';
import { examWord, weekSet } from './today';

export interface PathPlanInput {
  /** The plan laid over the live notes of the doctor's textbook (the same one Today reads). */
  plan: Plan;
  /** The textbook's live topic map, for the book's parts; null when nothing is published. */
  map: BookToc | null;
  /** The doctor's dates: today, the day the plan started, and the week of the plan today falls in. */
  today: string;
  start: string;
  week: number;
  exam: { id: string; name: string; date: string };
  dailyMinutes: DailyMinutes;
  /** The date (the doctor's) each finished topic was finished on, by slug. */
  finishedOn: ReadonlyMap<string, string>;
  /** The doctor's state in the notes they touched (learning's shelf). */
  shelf: readonly ShelfEntry[];
}

const WORDS = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const count = (n: number, unit: string): string => `${WORDS[n] ?? n} ${unit}${n === 1 ? '' : 's'}`;

/**
 * A stretch of days as a doctor says it: "three days", "a week", "ten days", "two weeks", "about four months". Under
 * two weeks it is said in weeks only within a day of a whole one (13 days is "two weeks"; 11 days is "11 days", never
 * "two weeks"); from two weeks on, to the nearest week.
 */
export function span(days: number): string {
  const weeks = Math.round(days / 7);
  if (days < 7 || (days < 14 && Math.abs(days - weeks * 7) > 1)) return count(Math.max(1, days), 'day');
  if (days < 63) return count(weeks, 'week');
  return `about ${count(Math.round(days / 30), 'month')}`;
}

/** "21 Dec", with the year when it is not today's. */
const dayOf = (iso: string, today: string): string => formatDayMonth(iso, iso.slice(0, 4) !== today.slice(0, 4));

/**
 * The day the last unread topic falls on when what is left is laid from today at the daily time (from tomorrow once
 * today's reading is done). It moves with the doctor: reading ahead brings it in, a gap pushes it out. Null: none left.
 */
export function finishBy(p: Plan, today: string, dailyMinutes: number): string | null {
  const left = p.queue.filter((t) => !t.done);
  if (!left.length) return null;
  const { passDays } = schedule(left.map((t) => t.minutes), dailyMinutes);
  return addDays(p.status === 'doneToday' ? addDays(today, 1) : today, passDays - 1);
}

/**
 * Rx's one line on the pace: the daily time, when the reading ends at it, and what that date is ahead of (the first
 * mock while it is still ahead, else the exam), with the gap first when the doctor is behind. Only the planner's
 * numbers, so it is never more than the plan knows.
 */
export function paceLine(i: { dailyMinutes: number; total: number; finishBy: string | null; today: string; firstMock: string | null; exam: { name: string; date: string }; behind: number }): string | null {
  if (!i.finishBy) return null;
  const exam = examWord(i.exam.name);
  const tail =
    i.firstMock && i.finishBy < i.firstMock
      ? `, ${span(daysBetween(i.finishBy, i.firstMock))} before your first mock`
      : i.finishBy < i.exam.date
        ? `, ${span(daysBetween(i.finishBy, i.exam.date))} before your ${exam}`
        : i.finishBy === i.exam.date
          ? `, the day of your ${exam}`
          : `, after your ${exam} on ${dayOf(i.exam.date, i.today)}`;
  const gap = i.behind > 0 ? `You are ${i.behind} ${i.behind === 1 ? 'topic' : 'topics'} behind the plan. ` : '';
  const what = i.total === 1 ? 'your topic' : i.total === 2 ? 'both topics' : `all ${i.total}`;
  return `${gap}At ${i.dailyMinutes} min a day you finish ${what} by ${dayOf(i.finishBy, i.today)}${tail}.`;
}

/** The path's topics by the book's part, in book order; chapters with no part set make one group, last. */
export function partsOf(map: BookToc | null, p: Plan): PathPlan['parts'] {
  const done = new Set(p.queue.filter((t) => t.done).map((t) => t.slug));
  const parts = new Map<string | null, { read: number; total: number }>();
  for (const c of [...(map?.chapters ?? [])].sort((a, b) => a.number - b.number)) {
    if (!c.topics.length) continue;
    const part = parts.get(c.part) ?? { read: 0, total: 0 };
    part.total += c.topics.length;
    part.read += c.topics.filter((t) => done.has(t.slug)).length;
    parts.set(c.part, part);
  }
  return [...parts.entries()].sort(([a], [b]) => Number(a === null) - Number(b === null)).map(([title, n]) => ({ title, ...n }));
}

/**
 * The plan's weeks (see `PathWeek` in the contracts): this week is exactly the set Today counts; a topic read outside
 * it sits in the week the doctor read it; an unread one ahead sits where the schedule puts it. A topic read on an
 * earlier plan (before the last switch) is in no week: counted in `before`.
 *
 * As on Today, this week counts its leftovers (unread topics the schedule placed in an earlier week) but does not list
 * them, other than the next read: a doctor back after a gap sees their next note and "+48 from earlier weeks", not a
 * wall of rows. A week with nothing in it is a step only when something was owed in it: a past week by whose end a
 * topic the schedule had placed was still unread, and was already published (the schedule is laid again from the
 * plan's first day when a note is published, so a new note alone would otherwise put "Nothing read" on every week the
 * doctor had nothing to read in). So a doctor who was ahead, or who has read everything, is never told "Nothing read"
 * for a week that asked nothing of them.
 */
export function weeksOf(i: Pick<PathPlanInput, 'plan' | 'map' | 'start' | 'week' | 'finishedOn' | 'shelf'>): { weeks: PathWeek[]; before: number } {
  const p = i.plan;
  const shelf = new Map(i.shelf.map((s) => [s.slug, s] as const));
  const todaySlug = todaySlugOf(p);
  const first = p.queue.find((t) => !t.done);
  const here = new Set(weekSet(p, i.week, i.start, i.finishedOn).map((t) => t.slug));
  const byWeek = new Map<number, Plan['queue']>();
  let before = 0;
  for (const t of p.queue) {
    const read = i.finishedOn.get(t.slug);
    if (!here.has(t.slug) && t.done && (read === undefined || read < i.start)) {
      before += 1;
      continue;
    }
    const week = here.has(t.slug) ? i.week : t.done ? Math.min(i.week, Math.floor(daysBetween(i.start, read!) / 7) + 1) : Math.floor(t.day / 7) + 1;
    byWeek.set(week, [...(byWeek.get(week) ?? []), t]);
  }
  // The day each note's live version was signed off (UTC's date: within hours of the doctor's, and the rule below
  // leans the doctor's way). A note with no date counts as always there.
  const liveOn = new Map((i.map?.chapters ?? []).flatMap((c) => c.topics.map((t) => [t.slug, t.reviewedAt?.slice(0, 10) ?? ''] as const)));
  // Something the schedule placed by the end of `week` was still unread when that week ended, and was published
  // before that day.
  const owed = (week: number): boolean => {
    const end = addDays(i.start, week * 7 - 1);
    return p.queue.some((t) => t.day >= 0 && t.day < week * 7 && (liveOn.get(t.slug) ?? '') < end && (!t.done || (i.finishedOn.get(t.slug) ?? '') > end));
  };
  const weeks: PathWeek[] = [];
  for (let week = 1; week <= Math.max(i.week, ...byWeek.keys()); week += 1) {
    const topics = byWeek.get(week) ?? [];
    // A week ahead with nothing placed in it (a long topic runs through it) is not a step on the rail; nor is this
    // week once everything is read, nor a past week that owed nothing.
    if (!topics.length && (week >= i.week || !owed(week))) continue;
    const from = addDays(i.start, (week - 1) * 7);
    const leftover = (t: Plan['queue'][number]): boolean => week === i.week && !t.done && t.day < (i.week - 1) * 7 && t !== first;
    const notes: PathNote[] = topics.filter((t) => !leftover(t)).map((t) => ({ slug: t.slug, title: t.title, chapter: t.chapter, ...standing(t, t.minutes, shelf.get(t.slug), todaySlug) }));
    weeks.push({
      week,
      from,
      to: addDays(from, 6),
      when: week < i.week ? 'past' : week === i.week ? 'here' : 'ahead',
      read: topics.filter((t) => t.done).length,
      total: topics.length,
      earlier: topics.length - notes.length,
      notes,
    });
  }
  return { weeks, before };
}

/** Assembles the Path (R1-37) from the plan. */
export function pathPlanFrom(i: PathPlanInput): PathPlan {
  const p = i.plan;
  const mock = firstMockFrom(i.start, i.exam.date);
  const firstMock = mock > i.today && mock < i.exam.date ? mock : null;
  const by = finishBy(p, i.today, i.dailyMinutes);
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
    line: paceLine({ dailyMinutes: i.dailyMinutes, total: p.queue.length, finishBy: by, today: i.today, firstMock, exam: i.exam, behind }),
    week: i.week,
    before,
    weeks,
    parts: partsOf(i.map, p),
  };
}
