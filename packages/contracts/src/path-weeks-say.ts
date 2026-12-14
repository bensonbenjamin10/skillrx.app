import { z } from 'zod';
import { WeekMinutes, WeeksSettings, WeeksSettingsBody } from './path-weeks';
import { WeeksOccasion, WeeksPreview } from './path-weeks-preview';
import { route } from './route';

/**
 * Plan with Rx, said or typed (ADR-0018): the doctor writes what is coming up, and Rx reads it into a proposal for
 * "Your weeks". Rx only proposes: this route writes nothing to the plan, and what it answers is applied only by
 * `putWeeks` on the doctor's tap.
 *
 * Rules the app can rely on (docs/domains/path.md, "What she types, read by Rx"):
 *
 * - **Every word shown is the server's.** The model answers in dates, minutes and keys only; the sentences are
 *   built from the plan, as the preview's are. Nothing of what she typed is stored or logged.
 * - **`draft`** is the proposal on screen (after "Change what I said"), read as the plan to change instead of the
 *   settings kept. **`turns`** are her earlier lines in this sheet, oldest first, so "the week after" can be read.
 * - **Always 200 for a doctor with a finished setup.** A request Rx cannot read, a busy minute, the day's limit and
 *   a model that does not answer are all answers (`kind`), each with its line.
 */

/** The most typed requests Rx reads for one doctor on one reading day. */
export const WEEKS_SAY_PER_DAY = 20;
export const WEEKS_SAY_TEXT_MAX = 500;
export const WEEKS_SAY_TURNS = 3;

export const SayWeeksBody = z
  .object({
    text: z.string().trim().min(2).max(WEEKS_SAY_TEXT_MAX),
    draft: WeeksSettingsBody.optional(),
    turns: z.array(z.string().trim().min(1).max(WEEKS_SAY_TEXT_MAX)).max(WEEKS_SAY_TURNS).optional(),
  })
  .strict();
export type SayWeeksBody = z.input<typeof SayWeeksBody>;

/** A chip: its words, and the whole settings to preview on its tap (no model is asked again). */
export const WeeksSayChoice = z.object({ label: z.string(), settings: WeeksSettings, occasion: WeeksOccasion.nullable() });
export type WeeksSayChoice = z.infer<typeof WeeksSayChoice>;

const Range = z.object({ from: z.iso.date(), to: z.iso.date() });

export const WeeksSaid = z.discriminatedUnion('kind', [
  /**
   * Rx read a change: `preview` is what `previewWeeks` answers for `settings` at its last step (it may say there is
   * nothing to apply, or that a day needs a subscription; with `alternative` the app shows the choice first).
   * `occasion` goes back with any later `previewWeeks` of these settings, so "nights" stays "nights".
   */
  z.object({ kind: z.literal('preview'), settings: WeeksSettings, occasion: WeeksOccasion.nullable(), preview: WeeksPreview }),
  /**
   * One thing is missing. `days`: which days ("Which nights?"); `choices` are Rx's guesses (0 to 3), and the app
   * adds "Other days", which opens question 1; `minutes` is how long she said, when she did. `minutes`: how long on
   * the days she named (`days`); the app opens question 2 on them.
   */
  z.object({ kind: z.literal('ask'), missing: z.enum(['days', 'minutes']), line: z.string(), choices: z.array(WeeksSayChoice).max(3), days: z.array(Range), minutes: WeekMinutes.nullable(), occasion: WeeksOccasion.nullable() }),
  /** It is her goal she wants to change (the exam, the stage, the everyday time): the app opens Your goal. `month` and `year` when she said when the exam is. */
  z.object({ kind: z.literal('goal'), field: z.enum(['exam', 'stage', 'daily']), line: z.string(), month: z.number().int().min(1).max(12).nullable(), year: z.number().int().nullable() }),
  /** Not something Your weeks can hold. `line` says what Rx can do instead; `offers` are those it can show at once ("Neurology first"). */
  z.object({ kind: z.literal('cannot'), reason: z.enum(['oneSubject', 'outsideWindow', 'tooMany', 'other']), line: z.string(), offers: z.array(WeeksSayChoice).max(3) }),
  /**
   * Too many requests this minute, or the day's `WEEKS_SAY_PER_DAY` are used (`today`). `note`: "Your plan hasn't
   * changed." `retryAfterSeconds` is the soonest another try is worth making; with `today` the line says when
   * ("type again tomorrow": her reading day turns at 4 am) and the app shows no countdown.
   */
  z.object({ kind: z.literal('busy'), today: z.boolean(), line: z.string(), note: z.string(), retryAfterSeconds: z.number().int().positive() }),
  /** Rx did not answer, or what it answered could not be read. What she typed stays in the app. */
  z.object({ kind: z.literal('unavailable'), line: z.string() }),
]);
export type WeeksSaid = z.infer<typeof WeeksSaid>;

export const WeeksSaidResponse = z.object({ said: WeeksSaid });
export type WeeksSaidResponse = z.infer<typeof WeeksSaidResponse>;

export const pathWeeksSayRoutes = {
  /**
   * Reads what the doctor typed into a proposal and answers its preview, or what is missing. Writes nothing to the
   * plan. `400 VALIDATION_FAILED`: the body, or a setup that is not finished. Never `402`, never `409`: a `draft`
   * that can no longer be applied is read as no draft.
   */
  sayWeeks: route({ method: 'POST', path: '/v1/path/weeks/say', body: SayWeeksBody, response: WeeksSaidResponse, auth: true }),
} as const;
