import { z } from 'zod';
import { Slug } from './content-blocks';
import { DailyMinutes } from './curriculum';
import { NoteState } from './library';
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
});
export type PathNote = z.infer<typeof PathNote>;

/**
 * One week of the plan (week 1 starts the day the plan started), with the notes that fall in it:
 *
 * - `past`: what the doctor read that week, by the date they finished it (other than a note this week holds: one the
 *   schedule places in this week counts here even when it was read early, so this week is Today's). Never what the
 *   schedule asked of it: the schedule is laid again whenever a note is published or the doctor's pace changes.
 * - `here`: this week, the same set Today counts ("Week 2 of your plan: 1 of 5 topics"): the notes the schedule places
 *   in it (read already or not), those finished during it, any unread one left from an earlier week, and the next
 *   unread note wherever it sits.
 * - `ahead`: the unread notes the schedule places in it.
 *
 * `read` of `total` count the week's whole set. `notes` lists it, except that this week's leftovers from earlier
 * weeks (other than the next read) are counted in `earlier` and not listed, as on Today ("+12 from earlier weeks").
 * An empty week is left out: one ahead, this week once everything is read, and a past week that owed nothing (the
 * doctor was ahead, or had read it all). A past week with nothing read in it is listed only when a topic the schedule
 * had placed by its end, and that was already published, was still unread then.
 */
export const PathWeek = z.object({
  week: z.number().int().positive(),
  from: z.iso.date(),
  to: z.iso.date(),
  when: z.enum(['past', 'here', 'ahead']),
  read: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  /** This week's unread topics from earlier weeks that `notes` does not list. 0 for every other week. */
  earlier: z.number().int().nonnegative(),
  notes: z.array(PathNote),
});
export type PathWeek = z.infer<typeof PathWeek>;

/**
 * The Path tab (R1-37): the doctor's whole plan by week, the map that Today is one day of. Every number, date and the
 * Rx line are the server's, from the same planner as Today and the Library.
 *
 * `status` is Today's: `ready`, `doneToday`, `noTopics` (nothing is published for the doctor's textbook yet: no weeks),
 * `pathDone` (every live note is read: the weeks are the ones the doctor read in).
 */
export const PathPlan = z.object({
  status: z.enum(['ready', 'doneToday', 'noTopics', 'pathDone']),
  /** The doctor's date today, in their time zone. */
  date: z.iso.date(),
  exam: z.object({ id: z.string(), name: z.string(), date: z.iso.date(), daysLeft: z.number().int().nonnegative() }),
  dailyMinutes: DailyMinutes,
  /** False while a topic the schedule placed before today is unread; null before the plan has a day behind it. */
  onPace: z.boolean().nullable(),
  /** Unread topics the schedule placed before today (0 when on pace). */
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
