import { z } from 'zod';
import { Slug } from './content-blocks';
import { DailyMinutes } from './curriculum';
import { route } from './route';

/**
 * "Your weeks" (Plan with Rx, ADR-0018): the days a doctor set to their own minutes (shorter, longer, or off) and
 * what they asked to read first. The planner lays the path over them, so Today, the Path and the Library all follow.
 *
 * Rules the app can rely on (docs/domains/path.md, "Your weeks"):
 *
 * - **Today is the server's.** A day can be set from tomorrow on (the doctor's reading day, which turns at 4 am), up
 *   to `WEEKS_AHEAD_DAYS` ahead and never past the exam. A date on or before today in a body is left as the server
 *   holds it and named in `skipped`; it is never an error, so Undo and Change always go through.
 * - **A body is the whole of it.** `settings` says every set day from tomorrow on and what is first. A date left out
 *   is cleared. So clearing one row is a `PUT` without that row, Undo is a `PUT` of `previous`, and `clear` takes
 *   every day the Path's sentence counts away and leaves `first` alone.
 * - **A day set longer than free reading allows** (set on a subscription that then ended) stays the doctor's, and is
 *   laid at their limit until they subscribe again. Its row says so (`cut`, `note`), the card's foot says why
 *   (`YourWeeks.note`), and the Path's sentence names it at the minutes it will be laid at, or not at all when those
 *   are the daily time. `clear` leaves such an unnamed day alone: only its own row's Clear takes it away.
 * - **A day set to the daily time is an ordinary day**: it is not kept and no row shows it.
 * - **The server writes every word** (`line`, `label`, `value`, `note`). The app never builds a sentence from these.
 */

/** The minutes a day can be set to. 0 is a day off. */
export const WEEK_MINUTES = [0, 15, 30, 45, 60] as const;
export const WeekMinutes = z.union([z.literal(0), z.literal(15), z.literal(30), z.literal(45), z.literal(60)]);
export type WeekMinutes = z.infer<typeof WeekMinutes>;

/** How far ahead a day can be set, counted from today. */
export const WEEKS_AHEAD_DAYS = 92;
/** The most entries (dates or ranges) one body may hold. */
export const WEEKS_MAX_ENTRIES = 12;

/** A run of days at the same minutes, first and last day included (one day: `from` equals `to`). */
export const WeeksRun = z.object({ from: z.iso.date(), to: z.iso.date(), minutes: WeekMinutes }).strict();
export type WeeksRun = z.infer<typeof WeeksRun>;

/** What is read first: one topic, or a part of the book (its title as the Path's `parts` gives it). */
export const WeeksFirst = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('topic'), slug: Slug }).strict(),
  z.object({ kind: z.literal('part'), title: z.string().trim().min(1).max(120) }).strict(),
]);
export type WeeksFirst = z.infer<typeof WeeksFirst>;

/** The settings as the server holds them, from tomorrow on: runs in date order, no two touching at the same minutes. */
export const WeeksSettings = z.object({ days: z.array(WeeksRun), first: WeeksFirst.nullable() });
export type WeeksSettings = z.infer<typeof WeeksSettings>;

/**
 * The settings as a body says them: single dates or ranges, in any order, at most `WEEKS_MAX_ENTRIES`. No date may
 * be said twice, and a range runs forward. What `GET` and every write return as `settings` can be sent back as it is.
 */
export const WeeksSettingsBody = z
  .object({
    days: z
      .array(z.union([z.object({ date: z.iso.date(), minutes: WeekMinutes }).strict(), WeeksRun.refine((r) => r.from <= r.to, { message: 'a range runs from its first day to its last' })]))
      .max(WEEKS_MAX_ENTRIES),
    first: WeeksFirst.nullable(),
  })
  .strict();
export type WeeksSettingsBody = z.input<typeof WeeksSettingsBody>;

/**
 * What the Path and Me show of the settings. Null when nothing is set.
 *
 * `line`: one sentence for the Path ("Your weeks: 15 min on Tue 15 to Thu 17 Dec, off on Fri 18 Dec"), capped
 * ("… and 2 more"). It names the days that will be laid at other minutes than the daily time, at the minutes they
 * will be laid at; null when there is none and nothing is first: the Path then shows no sentence and no Clear, and
 * Me still shows the rows. `rows`: the set days from tomorrow on, one row a run: `label` "Tue 15 to Thu 17 Dec",
 * `value` "15 min a day" or "Off", as the doctor set them. `cut`: the run is longer than the doctor may read without
 * a subscription; `note` then says what it is laid at ("30 min for now."), else null. `note` (the card's foot, shown
 * with "See plans"): why, in the words of `options.note` ("45 and 60 min need a subscription."), while any row is
 * cut, else null. `first`: the row above them; `label` is the topic's or the part's title, `line` is its small line
 * ("Read first, from Sun 13 Dec" while that day is ahead, then "Read first"). It is null once nothing unread is left
 * in it, though `settings.first` still names it until the next write.
 *
 * A row is read loosely (a key this build does not know is dropped, not refused), so the server can say more about a
 * row without breaking an app built before it. (`WeeksRun` itself stays strict: it is also what a body sends.)
 */
export const YourWeeks = z.object({
  line: z.string().nullable(),
  rows: z.array(z.object({ ...WeeksRun.shape, label: z.string(), value: z.string(), cut: z.boolean(), note: z.string().nullable() })),
  note: z.string().nullable(),
  first: z.object({ label: z.string(), from: z.iso.date(), line: z.string() }).nullable(),
});
export type YourWeeks = z.infer<typeof YourWeeks>;

/** What the guided questions offer this doctor. */
export const WeeksOptions = z.object({
  /** The doctor's reading day today, and the first and last day that can be set (`to` before `from`: none can). */
  today: z.iso.date(),
  from: z.iso.date(),
  to: z.iso.date(),
  exam: z.iso.date(),
  /** The first mock, when it is still ahead. */
  firstMock: z.iso.date().nullable(),
  dailyMinutes: DailyMinutes,
  /** Every choice, in order; `allowed` false is drawn off (free reading: a longer day needs a subscription). */
  minutes: z.array(z.object({ minutes: WeekMinutes, allowed: z.boolean() })).length(WEEK_MINUTES.length),
  /** The line under the choices when one is not allowed ("45 and 60 min need a subscription."); null when all are. */
  note: z.string().nullable(),
  /** The parts of the book with something unread, in the path's order. */
  parts: z.array(z.object({ title: z.string(), unread: z.number().int().positive() })),
  /** The unread topics in the path's order (at most 600), for "Find a topic or a subject". */
  topics: z.array(z.object({ slug: Slug, title: z.string(), part: z.string().nullable() })),
  /**
   * What she could type, with this doctor's own dates and a subject of her own book ("Nights Tue 15 to Thu 17 Dec"),
   * for the chips under "For example": a tap fills the composer. At most 3; none when no day can be set.
   * An app that reaches a server from before this field reads none.
   */
  examples: z.array(z.string()).max(3).default([]),
});
export type WeeksOptions = z.infer<typeof WeeksOptions>;

/** `version` counts the doctor's changes; a write sends the one it was shown. */
export const Weeks = z.object({ yourWeeks: YourWeeks.nullable(), settings: WeeksSettings, version: z.number().int().nonnegative(), options: WeeksOptions });
export type Weeks = z.infer<typeof Weeks>;
/** `weeks` is null until onboarding is finished, and while the goal cannot be planned (as Today's is). */
export const WeeksResponse = z.object({ weeks: Weeks.nullable() });
export type WeeksResponse = z.infer<typeof WeeksResponse>;

export const PutWeeksBody = z.object({ settings: WeeksSettingsBody, version: z.number().int().nonnegative() }).strict();
export type PutWeeksBody = z.input<typeof PutWeeksBody>;
export const ClearWeeksBody = z.object({ version: z.number().int().nonnegative() }).strict();
export type ClearWeeksBody = z.infer<typeof ClearWeeksBody>;

/**
 * A write's answer: the settings as they now stand, and as they stood just before (`previous`: send it back, with
 * the new `version`, to undo). `skipped`: dates of the body that were left alone because their day had begun or
 * passed. Today and the Path are laid over the new settings from the next read.
 */
export const WeeksWritten = z.object({
  yourWeeks: YourWeeks.nullable(),
  settings: WeeksSettings,
  version: z.number().int().nonnegative(),
  previous: WeeksSettings,
  skipped: z.array(z.iso.date()),
});
export type WeeksWritten = z.infer<typeof WeeksWritten>;

export const pathWeeksRoutes = {
  /** The doctor's settings and what the guided questions can offer. */
  weeks: route({ method: 'GET', path: '/v1/path/weeks', response: WeeksResponse, auth: true }),
  /**
   * Apply. `409 PLAN_CHANGED`: the settings changed since `version` (another device, or a switch of goal): read
   * again and show the doctor what stands. `409 WEEKS_STALE`: what was asked first is no longer waiting (read, or its
   * note withdrawn): read again. `402 NEEDS_SUBSCRIPTION`: a day was raised above what free reading allows
   * (`options.minutes`). `400 VALIDATION_FAILED`: a date outside `options.from` to `options.to`, a date said twice,
   * or no finished setup. Sending the same body again after it was applied answers 200 with the same settings.
   */
  putWeeks: route({ method: 'PUT', path: '/v1/path/weeks', body: PutWeeksBody, response: WeeksWritten, auth: true }),
  /**
   * Clear the set days from tomorrow on (all the Path's sentence counts). What is first stays, and so does a day
   * cut to the daily time (see the rules above). The same answers as `putWeeks`.
   */
  clearWeeks: route({ method: 'POST', path: '/v1/path/weeks/clear', body: ClearWeeksBody, response: WeeksWritten, auth: true }),
} as const;
