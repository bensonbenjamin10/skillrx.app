import { z } from 'zod';
import { Slug } from './content-blocks';
import { route } from './route';

/**
 * What a doctor has kept, for their page (ADR-0042, R1-277): how many things are saved, and which notes hold their
 * marks and the questions they got wrong. Counts and titles only: nothing here is reading, so the meter is not asked.
 * Only live notes are counted, so every row opens. Cards due come from recall's own count (`GET /v1/cards/count`).
 */
export const KeptNote = z.object({ slug: Slug, title: z.string(), count: z.number().int().positive() });
export type KeptNote = z.infer<typeof KeptNote>;

/** `total` is the sum of the notes' counts; the notes with the most first. */
const KeptIn = z.object({ total: z.number().int().nonnegative(), notes: z.array(KeptNote) });
export type KeptIn = z.infer<typeof KeptIn>;

export const KeptResponse = z.object({
  /** As the Saved list counts them (`GET /v1/saved`). */
  saved: z.number().int().nonnegative(),
  /** My marks: highlights, typed notes, and paragraphs with ink, each as one. What an eraser hid is not counted. */
  marks: KeptIn,
  /**
   * Questions in a note whose latest counted answer is wrong by the note's answer today. One answered right since, one
   * the note no longer asks, and one whose answer was corrected since, are not counted.
   */
  wrong: KeptIn,
});
export type KeptResponse = z.infer<typeof KeptResponse>;

export const keptRoutes = {
  kept: route({ method: 'GET', path: '/v1/learning/kept', response: KeptResponse, auth: true }),
} as const;
