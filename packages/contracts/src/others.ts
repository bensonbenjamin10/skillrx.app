import { z } from 'zod';
import { OptionKey } from './content-document';

/** How many doctors must have answered a question before a group's shares are shown (R1-270). */
export const OTHERS_MIN = 30;

/**
 * How others answered a question (R1-270): the share of doctors who picked each option on their first answer, one answer
 * per doctor, the reader's own included. `group`: residents in the reader's own year once {@link OTHERS_MIN} of them have
 * answered, else every doctor once that many have; with fewer there is nothing to show and the server sends none.
 * `about` is rounded to the nearest ten, so no one's pick can be worked out from a change. `shares` add up to 100.
 */
export const OthersAnswered = z.object({
  group: z.enum(['year', 'all']),
  /** The year of residency, for `year`; null for `all`. */
  year: z.number().int().min(1).max(3).nullable(),
  about: z.number().int().min(OTHERS_MIN),
  shares: z.array(z.object({ key: OptionKey, percent: z.number().int().min(0).max(100) })).min(2),
});
export type OthersAnswered = z.infer<typeof OthersAnswered>;
