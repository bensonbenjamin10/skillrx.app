import { z } from 'zod';
import { Slug } from './content-blocks';
import { WEEK_MINUTES, WEEKS_MAX_ENTRIES, WeekMinutes, WeeksSettings, WeeksSettingsBody } from './path-weeks';
import { route } from './route';

/**
 * The preview of a change to "Your weeks" (Plan with Rx, ADR-0018): what the plan would be with the settings a
 * doctor is about to apply. It keeps nothing of the proposal. The server lays the plan twice with the same planner, once over the
 * settings as kept and once over the proposal, and says what differs. Every sentence is the server's, built from the
 * plan's own numbers; no model writes one.
 *
 * Rules the app can rely on (docs/domains/path.md, "The preview of a change"):
 *
 * - **The proposal is the whole settings**, as `putWeeks` takes them. `settings` in the answer is the proposal as the
 *   server would hold it: send it, with `version`, to `putWeeks` to apply.
 * - **It is refused only as `putWeeks` is** (`400 VALIDATION_FAILED`, `409 WEEKS_STALE`), but never for free
 *   reading: a day raised above what the doctor may read answers 200 with `reason: 'needsSubscription'`.
 * - **`changed` false** means there is nothing to apply: `reason` says why, and `line` says it to the doctor. With
 *   `needsSubscription` the answer's `settings` are the ones kept, not the proposal: an app that wants to apply the
 *   proposal once the doctor subscribes keeps its own copy of it.
 * - **Bounded.** `moves` lists at most `WEEKS_MOVES_LISTED` topics of the next `WEEKS_MOVES_DAYS` days and
 *   `afterWeeks` at most `WEEKS_AFTER_WEEKS` weeks, whatever the length of the path.
 */

/** Which of the guided questions is asking (it picks the voice of `line`); `final` is the preview before Apply. */
export const WEEKS_PREVIEW_STEPS = ['days', 'minutes', 'first', 'final'] as const;
export const WeeksPreviewStep = z.enum(WEEKS_PREVIEW_STEPS);
export type WeeksPreviewStep = z.infer<typeof WeeksPreviewStep>;

/** What the doctor called the days, when Rx read their own words; only `nights` changes a sentence ("those 3 nights"). */
export const WeeksOccasion = z.enum(['nights', 'posting', 'leave', 'exam']);
export type WeeksOccasion = z.infer<typeof WeeksOccasion>;

/** The moves the preview shows before its fold; `movesSummary.rest` speaks of the ones after them. */
export const WEEKS_MOVES_SHOWN = 3;
/** The most moves one answer lists, and how far ahead of today a listed move may lie. */
export const WEEKS_MOVES_LISTED = 40;
export const WEEKS_MOVES_DAYS = 28;
/** The most weeks `afterWeeks` holds. */
export const WEEKS_AFTER_WEEKS = 8;

const Range = z
  .object({ from: z.iso.date(), to: z.iso.date() })
  .strict()
  .refine((r) => r.from <= r.to, { message: 'a range runs from its first day to its last' });

export const PreviewWeeksBody = z
  .object({
    settings: WeeksSettingsBody,
    /** Absent: `final`. */
    step: WeeksPreviewStep.optional(),
    /**
     * The days the doctor is answering about ("those days"), as single dates or ranges. Absent: the days whose
     * minutes the proposal changes. At step `days` no minutes are chosen yet, so the line only names them; at step
     * `minutes` the answer's `variants` set them to each choice.
     */
    days: z.array(z.union([z.object({ date: z.iso.date() }).strict(), Range])).max(WEEKS_MAX_ENTRIES).optional(),
    occasion: WeeksOccasion.nullable().optional(),
  })
  .strict();
export type PreviewWeeksBody = z.input<typeof PreviewWeeksBody>;

/**
 * Where the plan's finish falls. With the first mock still ahead: `beforeMock`, `onMock`, `afterMock` (after it, and
 * before the exam). With no mock ahead: `beforeExam`. Either way `onExam` and `afterExam`.
 */
export const WeeksFits = z.enum(['beforeMock', 'onMock', 'afterMock', 'beforeExam', 'onExam', 'afterExam']);
export type WeeksFits = z.infer<typeof WeeksFits>;

/**
 * What the change does to the finish. `tiles` are the two boxes of the preview, in words: "Path done" with the day
 * it was (`was`, struck through; null when it does not move) and the day it would be (`value`), then the first mock
 * (or the exam once the mock is past) with `note` "Unchanged". `fits` and the dates are null when nothing is unread.
 */
export const WeeksEffect = z.object({
  finishBefore: z.iso.date().nullable(),
  finishAfter: z.iso.date().nullable(),
  firstMock: z.iso.date().nullable(),
  fits: WeeksFits.nullable(),
  tiles: z.array(z.object({ label: z.string(), was: z.string().nullable(), value: z.string(), note: z.string().nullable() })),
});
export type WeeksEffect = z.infer<typeof WeeksEffect>;

/** An unread topic whose day changes: `was` and `now` are `from` and `to` in words ("Tue 15 Dec"). */
export const WeeksMove = z.object({ slug: Slug, title: z.string(), from: z.iso.date(), to: z.iso.date(), was: z.string(), now: z.string() });
export type WeeksMove = z.infer<typeof WeeksMove>;

/**
 * All the moves, counted over the whole plan. `line`: "19 topics move a day or two". `rest`: the fold under the
 * first `WEEKS_MOVES_SHOWN` rows ("16 later topics move a day or two"), null when there are no more than those.
 * `more`: what `moves` leaves out ("12 more after Sat 9 Jan"), null when it lists them all. A shift is counted in
 * days, later positive.
 */
export const WeeksMovesSummary = z.object({
  count: z.number().int().positive(),
  minShiftDays: z.number().int(),
  maxShiftDays: z.number().int(),
  line: z.string(),
  rest: z.string().nullable(),
  more: z.string().nullable(),
});
export type WeeksMovesSummary = z.infer<typeof WeeksMovesSummary>;

/** A week of the plan as it would be: `total` its topics, `set` the words for its set days (as `PathWeek.set`). */
export const WeeksAfterWeek = z.object({ week: z.number().int().positive(), from: z.iso.date(), to: z.iso.date(), total: z.number().int().nonnegative(), set: z.string().nullable() });
export type WeeksAfterWeek = z.infer<typeof WeeksAfterWeek>;

export const WeeksPreview = z.object({
  /** The version the preview was laid over, and the proposal as the server would hold it: what Apply sends. */
  version: z.number().int().nonnegative(),
  settings: WeeksSettings,
  /** Dates of the body that were left alone because their day had begun or passed (as `putWeeks`). */
  skipped: z.array(z.iso.date()),
  /** False: nothing to apply, and `reason` says why. */
  changed: z.boolean(),
  /**
   * `same`: the settings are like that already. `needsSubscription`: a day is raised above what free reading
   * allows (`needsSubscription.minutes`). Days off after the last unread topic are a change like any other
   * (`changed` true, no moves): Apply keeps them (D-75).
   */
  reason: z.enum(['same', 'needsSubscription']).nullable(),
  /** Rx's sentence, in the voice of `step`. Null only at step `days` with no day picked. */
  line: z.string().nullable(),
  /** "Those days": how many, and their names ("Tue 15, Wed 16 and Thu 17 Dec"). Null when the change names no day. */
  days: z.object({ count: z.number().int().positive(), label: z.string() }).nullable(),
  effect: WeeksEffect,
  /** In the order of the days they move to; at most `WEEKS_MOVES_LISTED`. Empty when nothing moves. */
  moves: z.array(WeeksMove).max(WEEKS_MOVES_LISTED),
  movesSummary: WeeksMovesSummary.nullable(),
  /**
   * The weeks from this one on whose topic count or set days would differ, as they would be; never the whole plan. (A
   * week that only trades one topic for another keeps its count and is not listed.)
   */
  afterWeeks: z.array(WeeksAfterWeek).max(WEEKS_AFTER_WEEKS),
  needsSubscription: z.object({ minutes: z.number().int().positive() }).nullable(),
  /**
   * When days off would end the path after the first mock: the same days at 15 min instead. `lead` says where the
   * proposal ends, `line` where this one would and asks which to show; `settings` is what to preview for it.
   */
  alternative: z.object({ settings: WeeksSettings, effect: WeeksEffect, lead: z.string(), line: z.string() }).nullable(),
  /**
   * At step `minutes`: the proposal with "those days" at each choice, in the order of `WEEK_MINUTES`, so a chip can
   * answer at once: its `line`, and the `settings` to carry on with. `allowed` false: free reading does not allow
   * it (`line` says so; `effect` is null). Null at every other step.
   */
  variants: z
    .array(z.object({ minutes: WeekMinutes, allowed: z.boolean(), changed: z.boolean(), line: z.string(), effect: WeeksEffect.nullable(), settings: WeeksSettings }))
    .length(WEEK_MINUTES.length)
    .nullable(),
});
export type WeeksPreview = z.infer<typeof WeeksPreview>;

export const WeeksPreviewResponse = z.object({ preview: WeeksPreview });
export type WeeksPreviewResponse = z.infer<typeof WeeksPreviewResponse>;

export const pathWeeksPreviewRoutes = {
  /**
   * What the plan would be with these settings. Keeps nothing of the proposal. `400 VALIDATION_FAILED` and `409 WEEKS_STALE` as
   * `putWeeks`; never `402`.
   */
  previewWeeks: route({ method: 'POST', path: '/v1/path/weeks/preview', body: PreviewWeeksBody, response: WeeksPreviewResponse, auth: true }),
} as const;
