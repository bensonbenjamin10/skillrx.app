import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { LESSON_OUTCOMES } from './content-lesson';

/**
 * A doctor's run through one active lesson (ADR-0012 §3), kept by the server so Resume works on any device. How each
 * step went is the doctor's own account (the app reports it), a learning record for them and for recall, never a mark.
 */
export const LessonOutcome = z.enum(LESSON_OUTCOMES);
export type LessonOutcome = z.infer<typeof LessonOutcome>;
const StepId = z.string().min(1).max(64);

export const LessonRun = z.object({
  blockId: ContentId,
  /** The step the doctor is on; the last step once finished. */
  stepId: StepId,
  /** How each finished step went, by step id. */
  outcomes: z.record(StepId, LessonOutcome),
  /** When the doctor finished the lesson; null while it is part way. */
  finishedAt: z.iso.datetime().nullable(),
});
export type LessonRun = z.infer<typeof LessonRun>;

/**
 * Save a run. The whole run is sent each time (it is small): "Run again" sends the first step with no outcomes.
 * `at`: when the device made this change; `sentAt`: the device's clock as it sends. As with positions, the server puts
 * `at` on its own clock and an older save changes nothing. The step ids must be the lesson's own in the live note.
 */
export const PutLessonRunBody = z
  .object({ stepId: StepId, outcomes: z.record(StepId, LessonOutcome), finished: z.boolean(), at: z.iso.datetime(), sentAt: z.iso.datetime() })
  .strict();
export type PutLessonRunBody = z.infer<typeof PutLessonRunBody>;

/** The run as stored after the save (the newest any device sent). */
export const LessonRunResponse = z.object({ run: LessonRun });
export type LessonRunResponse = z.infer<typeof LessonRunResponse>;

export const LessonRunParams = z.object({ slug: Slug, blockId: ContentId }).strict();
