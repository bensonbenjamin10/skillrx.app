import { z } from 'zod';
import { DailyMinutes, SegmentId } from './curriculum';
import { route } from './route';

/** Where a doctor resumes onboarding: the stage step, the goal step, or done (home). */
export const OnboardingStep = z.enum(['stage', 'goal', 'done']);
export type OnboardingStep = z.infer<typeof OnboardingStep>;

/**
 * What the goal step shows under the daily-time chips, computed by the server (rule 7). PROVISIONAL: a simple
 * formula until the planner (R1-06) plans from the real topic map; see docs/domains/path.md.
 */
export const PathPreview = z.object({
  /** Whole months from today to the exam ("That's 17 months"). */
  monthsLeft: z.number().int().nonnegative(),
  daysLeft: z.number().int().nonnegative(),
  /** Full passes through the path that fit before the exam at this daily time. 0: not even one. */
  rounds: z.number().int().nonnegative(),
  /** When those rounds are done; with 0 rounds, when one pass would be (after the exam). */
  pathDoneBy: z.iso.date(),
  firstMock: z.iso.date(),
  /** Rounds at every daily time on offer, for "15 min gives one round · 45 min gives three". */
  roundsByMinutes: z.array(z.object({ minutes: DailyMinutes, rounds: z.number().int().nonnegative() })),
  provisional: z.literal(true),
});
export type PathPreview = z.infer<typeof PathPreview>;

export const PathProfile = z.object({
  segment: SegmentId.nullable(),
  residencyYear: z.number().int().min(1).max(3).nullable(),
  specialtyId: z.string().nullable(),
  examId: z.string().nullable(),
  targetDate: z.iso.date().nullable(),
  /** 'calendar': the exam's usual date for the doctor's batch. 'doctor': the doctor changed it. */
  targetDateSetBy: z.enum(['calendar', 'doctor']).nullable(),
  dailyMinutes: DailyMinutes.nullable(),
  /** The textbook Rx set for this goal ("set by Rx"). */
  textbook: z.string().nullable(),
  step: OnboardingStep,
  completedAt: z.iso.datetime().nullable(),
  /** Present once there is an exam date and a daily time. */
  preview: PathPreview.nullable(),
});
export type PathProfile = z.infer<typeof PathProfile>;

/** `profile` is null until the doctor's first onboarding save. */
export const PathProfileResponse = z.object({ profile: PathProfile.nullable() });
export type PathProfileResponse = z.infer<typeof PathProfileResponse>;

/**
 * Save some answers. Anything left out keeps its value. The server fills what follows from an answer: a new stage
 * gets its usual exam (and specialty) when the old ones don't apply; a new exam or residency year gets the exam's
 * usual date unless `targetDate` is given. `complete: true` finishes onboarding and needs every answer.
 */
export const UpdatePathProfileBody = z
  .object({
    segment: SegmentId,
    residencyYear: z.number().int().min(1).max(3).nullable(),
    specialtyId: z.string().min(1).nullable(),
    examId: z.string().min(1),
    targetDate: z.iso.date(),
    dailyMinutes: DailyMinutes,
    complete: z.literal(true),
  })
  .partial()
  .strict();
export type UpdatePathProfileBody = z.input<typeof UpdatePathProfileBody>;

export const pathRoutes = {
  getProfile: route({ method: 'GET', path: '/v1/path/profile', response: PathProfileResponse, auth: true }),
  updateProfile: route({ method: 'PUT', path: '/v1/path/profile', body: UpdatePathProfileBody, response: PathProfileResponse, auth: true }),
} as const;
