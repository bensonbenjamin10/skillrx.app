import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { route } from './route';

/** New reports a doctor may send in 24 hours, as for cards (`CARD_REPORTS_PER_DAY`). */
export const NOTE_REPORTS_PER_DAY = 20;
export const NOTE_REPORT_WORDS_MAX = 500;

/** What looks wrong: the marked answer, a fact or a number, a picture or a table, out of date, something else. */
export const NoteReportWhat = z.enum(['answer', 'fact', 'picture', 'outdated', 'other']);
export type NoteReportWhat = z.infer<typeof NoteReportWhat>;

/** What is reported: a question, or the block of the note at the doctor's reading line. */
export const NoteReportTarget = z.object({ kind: z.enum(['question', 'block']), id: ContentId }).strict();
export type NoteReportTarget = z.infer<typeof NoteReportTarget>;

/**
 * "Report an error" (R1-270). `id` is made by the app (a uuid), so a retry is recorded once. `version`: the version the
 * doctor read. A question already reported by this doctor in that version returns the first report (`created` false).
 * More than {@link NOTE_REPORTS_PER_DAY} new reports in 24 hours is RATE_LIMITED. A target the live note no longer has is
 * NOT_FOUND.
 */
export const PostNoteReportBody = z
  .object({
    id: z.uuid(),
    slug: Slug,
    version: z.number().int().positive(),
    target: NoteReportTarget,
    what: NoteReportWhat,
    words: z.string().trim().min(1).max(NOTE_REPORT_WORDS_MAX).optional(),
  })
  .strict()
  .refine((b) => b.what !== 'answer' || b.target.kind === 'question', { path: ['what'], message: 'only a question has a marked answer' });
export type PostNoteReportBody = z.infer<typeof PostNoteReportBody>;
/** `id`: the report as kept, to undo it with (an earlier one's when `created` is false). */
export const NoteReportResponse = z.object({ id: z.uuid(), created: z.boolean() });
export type NoteReportResponse = z.infer<typeof NoteReportResponse>;

export const NoteReportParams = z.object({ id: z.uuid() }).strict();
/** Undo: the doctor's report is taken back. One already gone answers the same. */
export const NoteReportUndone = z.object({ id: z.uuid() });
export type NoteReportUndone = z.infer<typeof NoteReportUndone>;

/**
 * Reports for reviewers (`GET /v1/admin/note-reports?limit=`, admin only; the ops connector's `list_note_reports`):
 * grouped by what was reported, newest first. Never a doctor's id or phone. `limit` groups, default 50, at most 200.
 */
export const NOTE_REPORT_WORDS_SHOWN = 20;
export const NoteReportsQuery = z.object({ limit: z.coerce.number().int().min(1).max(200).optional() }).strict();
export const NoteReportGroup = z.object({
  topicSlug: z.string(),
  topicVersion: z.number().int(),
  kind: z.enum(['question', 'block']),
  targetId: z.string(),
  reports: z.number().int().min(1),
  doctors: z.number().int().min(1),
  what: z.array(NoteReportWhat),
  /** Their own words, distinct, newest first. */
  words: z.array(z.string()).max(NOTE_REPORT_WORDS_SHOWN),
  latestAt: z.iso.datetime(),
});
export type NoteReportGroup = z.infer<typeof NoteReportGroup>;
export const NoteReportList = z.object({ groups: z.array(NoteReportGroup) });
export type NoteReportList = z.infer<typeof NoteReportList>;

export const noteReportRoutes = {
  report: route({ method: 'POST', path: '/v1/learning/reports', body: PostNoteReportBody, response: NoteReportResponse, auth: true }),
  undo: route({ method: 'DELETE', path: '/v1/learning/reports/:id', params: NoteReportParams, response: NoteReportUndone, auth: true }),
  list: route({ method: 'GET', path: '/v1/admin/note-reports', response: NoteReportList, admin: true }),
} as const;
