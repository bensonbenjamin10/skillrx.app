import { z } from 'zod';
import { route } from './route';

/** The four stages a doctor can stand at (ADR-0001 §2). Switchable among the open ones (ADR-0050). */
export const SegmentId = z.enum(['mbbs', 'pg', 'resident', 'practice']);
export type SegmentId = z.infer<typeof SegmentId>;

/** The daily times a doctor can give (board "Goal"). Planned minutes always equal this. */
export const DAILY_MINUTES = [15, 30, 45, 60] as const;
export const DailyMinutes = z.literal(DAILY_MINUTES);
export type DailyMinutes = z.infer<typeof DailyMinutes>;

export const Segment = z.object({
  id: SegmentId,
  title: z.string(),
  subtitle: z.string(),
  /** Residents and practising doctors pick a specialty; students and aspirants don't. */
  hasSpecialty: z.boolean(),
  /** Residents say which year they are in; the exit exam date follows from it. */
  hasResidencyYear: z.boolean(),
  /** The exams this stage can aim for, most usual first. The first is the default. */
  examIds: z.array(z.string()).min(1),
});
export type Segment = z.infer<typeof Segment>;

/** The shelf a specialty stands on in the picker, so a list of 30 can be narrowed to one of three. */
export const SpecialtyGroup = z.enum(['medical', 'surgical', 'diagnostic']);
export type SpecialtyGroup = z.infer<typeof SpecialtyGroup>;

export const Specialty = z.object({
  id: z.string(),
  name: z.string(),
  /** The degree a resident reads for: "MD General Medicine". */
  degree: z.enum(['MD', 'MS']),
  /** The textbook Rx sets as the spine of this specialty's path. */
  textbook: z.string(),
});
export type Specialty = z.infer<typeof Specialty>;

/**
 * When an exam usually happens. `months`: it sits in these calendar months (1–12). `rolling`: booked any time;
 * a doctor usually sits it `leadMonths` after starting. Dates are a batch's usual calendar until announced (D-21).
 */
export const ExamCalendar = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('months'), months: z.array(z.number().int().min(1).max(12)).min(1) }),
  z.object({ kind: z.literal('rolling'), leadMonths: z.number().int().positive() }),
]);
export type ExamCalendar = z.infer<typeof ExamCalendar>;

export const Exam = z.object({
  id: z.string(),
  name: z.string(),
  segments: z.array(SegmentId).min(1),
  calendar: ExamCalendar,
  /** 'usual' until the exam body announces a date; then 'announced' with `announcedDate`. */
  status: z.enum(['usual', 'announced']),
  announcedDate: z.iso.date().nullable(),
});
export type Exam = z.infer<typeof Exam>;

/** Everything onboarding offers, served by the curriculum context. Configuration, not code in the app (ADR-0001 §6). */
export const OnboardingOptions = z.object({
  segments: z.array(Segment),
  specialties: z.array(Specialty),
  exams: z.array(Exam),
  dailyMinutes: z.array(DailyMinutes),
});
export type OnboardingOptions = z.infer<typeof OnboardingOptions>;

export const curriculumRoutes = {
  onboardingOptions: route({ method: 'GET', path: '/v1/onboarding/options', response: OnboardingOptions, auth: true }),
} as const;
