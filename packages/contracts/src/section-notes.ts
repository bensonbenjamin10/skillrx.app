import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { InkAppId } from './ink';
import { route } from './route';

/**
 * A doctor's typed notes on a note's sections (R1-24c, Pen plan v2 "Typed notes", v2.1 N-M8): plain text, one section
 * each ('' for before the first heading), listed in My marks ("Note on <section>…"). Hers alone; Rx reads them only
 * when she asks. Served as `routes.notes` (R1-24c).
 */
export const SECTION_NOTE_TEXT_MAX = 2000;
/** Most typed notes one doctor keeps on one note. */
export const SECTION_NOTES_PER_TOPIC_MAX = 200;

/**
 * Create, edit, delete or restore. `step`: 1 to create; an edit sends the step it knows + 1 (409 CONFLICT when the
 * server has that step or a higher one with another body: reload the note and show hers). The same step and body again
 * is the same call. `deleted: true` deletes (text not needed); the toast's Undo sends the text again with the next step
 * (past the note's limit only within 10 minutes of the delete). A note deleted 30 days ago is gone, words and all (an
 * Undo after that makes it again, as a new note). `version`: the note version on screen, kept with the heading's words
 * so a section changed since shows the note as "from an earlier version".
 */
/** Plain text: line breaks and tabs are fine; no other control character (Postgres cannot store a NUL at all). */
const NOTE_TEXT = /^(?:[^\p{Cc}]|[\n\t])*$/u;
/** A note's step (stored as a Postgres integer). Line breaks sent as CRLF or CR are read as LF. */
const Step = z.number().int().min(1).max(2_147_483_647);

export const SectionNoteBody = z.union([
  z.strictObject({ topic: Slug, version: z.number().int().min(1), section: z.union([ContentId, z.literal('')]), text: z.string().transform((t) => t.replace(/\r\n?/g, '\n')).pipe(z.string().trim().min(1).max(SECTION_NOTE_TEXT_MAX).regex(NOTE_TEXT, 'a note is plain text')), step: Step }),
  z.strictObject({ step: Step.min(2), deleted: z.literal(true) }),
]);
export type SectionNoteBody = z.infer<typeof SectionNoteBody>;

/** `fits`: false when the live note no longer has the section, or its heading's words have changed since. */
export const SectionNote = z.object({
  id: z.uuid(),
  section: z.string(),
  text: z.string(),
  step: z.number().int(),
  version: z.number().int(),
  fits: z.boolean(),
  updatedAt: z.iso.datetime(),
});
export type SectionNote = z.infer<typeof SectionNote>;

/** `deleted`: true after a delete (the note is then left out of the list). */
export const SectionNoteResponse = z.object({ note: SectionNote, deleted: z.boolean() });
export type SectionNoteResponse = z.infer<typeof SectionNoteResponse>;

/** Her typed notes on one note, in the note's order of sections, then oldest first. */
export const SectionNotesResponse = z.object({ topic: Slug, liveVersion: z.number().int(), notes: z.array(SectionNote), limit: z.number().int() });
export type SectionNotesResponse = z.infer<typeof SectionNotesResponse>;

const SlugOnly = z.object({ slug: Slug }).strict();
const Id = z.object({ id: InkAppId }).strict();

export const sectionNoteRoutes = {
  /** 404 when the note is not live. */
  list: route({ method: 'GET', path: '/v1/learning/topics/:slug/notes', params: SlugOnly, response: SectionNotesResponse, auth: true }),
  /**
   * 404 when the note was never live or a delete names a note she does not have. A new note past
   * {@link SECTION_NOTES_PER_TOPIC_MAX} is 409 NOTES_LIMIT.
   */
  put: route({ method: 'PUT', path: '/v1/learning/notes/:id', params: Id, body: SectionNoteBody, response: SectionNoteResponse, auth: true }),
} as const;
