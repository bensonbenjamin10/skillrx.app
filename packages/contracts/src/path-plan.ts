import { z } from 'zod';
import { Slug } from './content-blocks';
import { DailyMinutes } from './curriculum';
import { NoteState } from './library';
import { YourWeeks } from './path-weeks';
import { route } from './route';

/** A note as a week of the path lists it: where the doctor stands in it, in the Library's wording and numbers. */
export const PathNote = z.object({
  slug: Slug,
  title: z.string(),
  chapter: z.object({ number: z.number().int(), title: z.string() }),
  state: NoteState,
  /** The doctor's estimate for the whole note (the same number Today and the Library show). */
  minutes: z.number().int().positive(),
  /** Minutes left from the doctor's saved place; null unless they are past the note's first block and not finished. */
  minutesLeft: z.number().int().positive().nullable(),
  checks: z.number().int().nonnegative(),
  checksAnswered: z.number().int().nonnegative(),
  checksRight: z.number().int().nonnegative(),
  /**
   * The day the plan lays an unread note on (two notes can share today); null once it is read. Always sent; optional
   * here only until the app's own fixtures carry it.
   */
  on: z.iso.date().nullable().optional(),
  /** The day the doctor read it, in their time zone; null while unread. Always sent; optional for an API a version behind the app (Me's week counts by it). */
  readOn: z.iso.date().nullable().optional(),
});
export type PathNote = z.infer<typeof PathNote>;

/**
 * One week of the plan (week 1 starts the day the plan started), with the notes that fall in it. The plan lays what
 * is unread from today at the daily time (a catch-up plan whenever the doctor is behind), so:
 *
 * - `past`: what the doctor read that week, by the date they finished it. Nothing unread is ever in a past week.
 * - `here`: this week: what the doctor read in it, and the unread notes the plan lays on its days from today.
 * - `ahead`: the unread notes the plan lays in it.
 *
 * `read` of `total` count the week's notes, and `notes` lists them all. An empty week is left out: one ahead, this
 * week once everything is read, and a past week that owed nothing (the doctor was ahead, or had read it all). A past
 * week with nothing read in it is listed only when, by its end, the plan would have finished more topics than the
 * doctor had read.
 */
export const PathWeek = z.object({
  week: z.number().int().positive(),
  from: z.iso.date(),
  to: z.iso.date(),
  when: z.enum(['past', 'here', 'ahead']),
  read: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  notes: z.array(PathNote),
  /**
   * The words for the days set in this week from tomorrow on, at the minutes they will be laid at ("15 min on Tue 15
   * to Thu 17 Dec"); null when none is, and for a past week. The rail marks such a week "Changed". Always sent;
   * optional here only until the app's own fixtures carry it.
   */
  set: z.string().nullable().optional(),
});
export type PathWeek = z.infer<typeof PathWeek>;

/**
 * The doctor's whole plan by week (R1-37), the map that Today is one day of. The Path tab drew it until ADR-0036 put
 * this week on Today; Plan with Rx still counts its weeks by it, and installed apps with that tab still read it. Every number, date and the
 * Rx line are the server's, from the same planner as Today and the Library.
 *
 * `status` is Today's: `ready`, `doneToday`, `noTopics` (nothing is published for the doctor's textbook yet: no weeks),
 * `pathDone` (every live note is read: the weeks are the ones the doctor read in), `dayOff` (today is set off).
 */
export const PathPlan = z.object({
  status: z.enum(['ready', 'doneToday', 'noTopics', 'pathDone', 'dayOff']),
  /** The doctor's date today, in their time zone. */
  date: z.iso.date(),
  exam: z.object({ id: z.string(), name: z.string(), date: z.iso.date(), daysLeft: z.number().int().nonnegative() }),
  dailyMinutes: DailyMinutes,
  /** False while the days gone by have asked for a topic the doctor has not read (`behind`); null before the plan has a day behind it. */
  onPace: z.boolean().nullable(),
  /** How many of the next unread topics the days gone by asked for and the doctor has not read (0 when on pace). */
  behind: z.number().int().nonnegative(),
  topicsRead: z.number().int().nonnegative(),
  topicsTotal: z.number().int().nonnegative(),
  /** Whole percent of the path's topics read, so the bar and the count agree (as on Today). */
  percent: z.number().int().min(0).max(100),
  /** The day the last unread topic falls on when the rest is laid from today at the daily time. Null with none left. */
  finishBy: z.iso.date().nullable(),
  /** The first mock on the plan, if it is still ahead: a milestone on the rail. */
  firstMock: z.iso.date().nullable(),
  /** Rx's one line on the pace, built from the numbers above. Null when there is nothing to pace. */
  line: z.string().nullable(),
  /** The week of the plan today falls in. */
  week: z.number().int().positive(),
  /** Topics read on an earlier plan (before the last switch of stage or goal): read, and in no week of this plan. */
  before: z.number().int().nonnegative(),
  weeks: z.array(PathWeek),
  /**
   * The doctor's set days and what they asked to read first (Your weeks, `path-weeks.ts`), with the `version` a
   * Clear sends. Null when nothing is set. Always sent; optional here only until the app's own fixtures carry it.
   */
  yourWeeks: YourWeeks.extend({ version: z.number().int().nonnegative() }).nullable().optional(),
  /** The path's topics by the book's part, in book order; `title` null for chapters whose part is not set (last). */
  parts: z.array(z.object({ title: z.string().nullable(), read: z.number().int().nonnegative(), total: z.number().int().positive() })),
});
export type PathPlan = z.infer<typeof PathPlan>;

/** `plan` is null until onboarding is finished, and while the goal cannot be planned (as Today's is). */
export const PathPlanResponse = z.object({ plan: PathPlan.nullable() });
export type PathPlanResponse = z.infer<typeof PathPlanResponse>;

export const pathPlanRoutes = {
  /** The doctor's whole plan by week. */
  plan: route({ method: 'GET', path: '/v1/path/plan', response: PathPlanResponse, auth: true }),
} as const;
