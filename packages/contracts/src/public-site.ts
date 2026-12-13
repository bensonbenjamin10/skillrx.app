import { z } from 'zod';
import { DailyMinutes, SegmentId } from './curriculum';
import { PathPreview } from './path';
import { route } from './route';

/**
 * What the public website reads besides the plans (ADR-0020): the plan a visitor shapes in the hero. No sign-in and
 * nothing saved. The server writes every sentence (docs/domains/path.md, "The public preview"); the numbers behind
 * them are in `preview`.
 */

/** In a path of the preview: "this answer was not given". The stage's default is used where the stage has that answer. */
export const NOT_GIVEN = '-';

const Part = z.string().regex(/^[a-z0-9-]{1,40}$/, 'a lower-case id');

/** A visitor's choice, as the five places of the path. Each is an id or a number as text, or `NOT_GIVEN`. */
export const PublicPreviewParams = z.object({ segment: Part, specialtyId: Part, residencyYear: Part, examId: Part, minutes: Part });
export type PublicPreviewParams = z.infer<typeof PublicPreviewParams>;

export const PublicPreviewOptions = z.object({
  segments: z.array(z.object({ id: SegmentId, title: z.string(), hasSpecialty: z.boolean(), hasResidencyYear: z.boolean(), examIds: z.array(z.string()).min(1) })),
  /** `short`: the name as a subject ("Medicine"), as the plan's own lines say it. */
  specialties: z.array(z.object({ id: z.string(), name: z.string(), short: z.string() })),
  exams: z.array(z.object({ id: z.string(), name: z.string() })),
  dailyMinutes: z.array(DailyMinutes),
});
export type PublicPreviewOptions = z.infer<typeof PublicPreviewOptions>;

/** The choice the plan was made for, defaults filled in. `targetDate` is the exam's usual (or announced) date. */
export const PublicPreviewChoice = z.object({
  segment: SegmentId,
  specialtyId: z.string().nullable(),
  residencyYear: z.number().int().min(1).max(3).nullable(),
  examId: z.string(),
  dailyMinutes: DailyMinutes,
  targetDate: z.iso.date(),
});
export type PublicPreviewChoice = z.infer<typeof PublicPreviewChoice>;

export const PublicPathPreview = z.object({
  options: PublicPreviewOptions,
  chosen: PublicPreviewChoice,
  /** "Resident · Medicine · 1st year · 15 min" */
  summary: z.string(),
  /** "17 months" */
  headline: z.string(),
  /** "to your exit exam, usually May 2028" */
  toExam: z.string(),
  /** "Once through Medicine": "by Nov 2027", then "First mock": "Sun 3 Jan". */
  facts: z.array(z.object({ label: z.string(), value: z.string() })),
  /** What a doctor who starts now reads first. Null while nothing is published for the subject. */
  tonight: z.object({ title: z.string(), minutes: z.number().int().positive() }).nullable(),
  /** The next topics in the path's order (three at most). `day`: "Tonight", "Mon", or "21 Dec" from a week on. */
  upNext: z.array(z.object({ title: z.string(), date: z.iso.date(), day: z.string() })).max(3),
  /** How many notes are published for the subject, and the line that says so. */
  live: z.object({ count: z.number().int().nonnegative(), line: z.string() }),
  preview: PathPreview,
});
export type PublicPathPreview = z.infer<typeof PublicPathPreview>;

export const publicSiteRoutes = {
  /** The default choice: a first-year resident on the pilot subject, 15 minutes a night. */
  pathPreview: route({ method: 'GET', path: '/v1/public/path-preview', response: PublicPathPreview }),
  /** One choice. A choice the catalogue does not offer is VALIDATION_FAILED. May be cached for five minutes. */
  pathPreviewFor: route({ method: 'GET', path: '/v1/public/path-preview/:segment/:specialtyId/:residencyYear/:examId/:minutes', params: PublicPreviewParams, response: PublicPathPreview }),
} as const;
