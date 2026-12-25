import { z } from 'zod';
import { Slug } from './content-blocks';

/** A note still to read, as Today's week card lists it: a tap opens it. */
export const WeekNote = z.object({
  slug: Slug,
  title: z.string(),
  /** The doctor's estimate for the note (the same number as everywhere else). */
  minutes: z.number().int().positive(),
});
export type WeekNote = z.infer<typeof WeekNote>;

/** The notes of one day: laid on it ahead, or read on it. */
export const WeekDay = z.object({ on: z.iso.date(), notes: z.array(WeekNote).min(1) });
export type WeekDay = z.infer<typeof WeekDay>;

/**
 * This week on Today (ADR-0036), which took the Path tab's place: the notes left in it and one line on the rest of the
 * plan. The week is Monday to Sunday, the seven days of `Today.week`. Every count, day and sentence is the server's.
 */
export const ThisWeek = z.object({
  /** Notes read since Monday on this plan, of those and the ones laid from today to Sunday (the session's own included). */
  read: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  /**
   * The days of this week (Monday on) with something read on this plan, in order, today's included, for the week's pages
   * (ADR-0045): {@link read} of them in all. Always sent; optional for older fixtures and an API a version behind.
   */
  done: z.array(WeekDay).optional(),
  /** Laid on today, after the session's own note. */
  today: z.array(WeekNote),
  /** The next day after today with something laid on it, in this week or a later one. Null when nothing is. */
  next: WeekDay.nullable(),
  /** The days of this week after `next` that hold something, in order. */
  rest: z.array(WeekDay),
  /** Rx's one line on the pace and the finish. Null with nothing left to read. */
  line: z.string().nullable(),
  /** The set days in words ("Your weeks: off on Fri 25 Dec"); null when there are none to name. */
  weeksLine: z.string().nullable(),
  /** The version of the doctor's set days, for a Clear; always the current one, whether or not any day is set. */
  weeksVersion: z.number().int().nonnegative(),
});
export type ThisWeek = z.infer<typeof ThisWeek>;
