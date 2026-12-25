import { z } from 'zod';
import { ReadPageRef, Slug } from './content-blocks';
import { route } from './route';

/**
 * Where the doctor stands in a note, in the one wording every screen uses (boards "Library", "Path"): `read` finished;
 * `today` the topic Today offers; `continue` opened and read past its first block, not finished; `new` not started.
 * `today` wins over `continue`: a started note that is today's topic is `today` and still carries `minutesLeft`.
 */
export const NoteState = z.enum(['read', 'today', 'continue', 'new']);
export type NoteState = z.infer<typeof NoteState>;

/** A live note as the Library lists it, with the doctor's own state and time. Every number is the server's. */
export const LibraryNote = z.object({
  slug: Slug,
  title: z.string(),
  chapter: z.object({ number: z.number().int(), title: z.string(), /** Null while the book's pages are not checked against the print. */ pages: ReadPageRef.nullable() }),
  state: NoteState,
  /** The doctor's estimate for the whole note: its minutes at their depth and pace (the same number Today shows). */
  minutes: z.number().int().positive(),
  /** Minutes left from the doctor's saved place; null unless they are past the note's first block and not finished. */
  minutesLeft: z.number().int().positive().nullable(),
  /**
   * The week of the doctor's plan an unfinished note falls in (1 is the plan's first week), never a week already
   * past: a note the doctor is behind on is this week's. Null once read, and in another subject's book.
   */
  planWeek: z.number().int().positive().nullable(),
  /**
   * Quick checks in the note; how many the doctor answered (first answers that still apply to the live version); and
   * how many of those were right. The same three numbers as the first win's summary, so a note reads the same on both.
   */
  checks: z.number().int().nonnegative(),
  checksAnswered: z.number().int().nonnegative(),
  checksRight: z.number().int().nonnegative(),
  /** The note's sections, in order ("In this note"). */
  sections: z.array(z.string()),
  reviewedBy: z.string(),
  reviewedAt: z.iso.datetime().nullable(),
});
export type LibraryNote = z.infer<typeof LibraryNote>;

/**
 * The Library (R1-36): the live notes of one subject's textbook, grouped by the book's parts in book order, with the
 * doctor's state in each. `own`: the subject the doctor's goal learns on (only then can a note be `today`).
 * `book` null and `parts` empty: nothing is published for the subject yet; `elsewhere` then names a subject that has
 * notes to open meanwhile (never set when the subject has notes).
 */
export const Library = z.object({
  subject: z.object({ id: z.string(), name: z.string(), textbook: z.string() }),
  own: z.boolean(),
  book: z.object({ slug: Slug, title: z.string(), edition: z.string(), shortLabel: z.string() }).nullable(),
  notes: z.number().int().nonnegative(),
  read: z.number().int().nonnegative(),
  /** The note to carry on with: the unfinished note the doctor read in most recently. Null when there is none. */
  continue: Slug.nullable(),
  parts: z.array(
    z.object({
      /** The part of the book; null for chapters whose part is not set. */
      title: z.string().nullable(),
      read: z.number().int().nonnegative(),
      notes: z.array(LibraryNote).min(1),
    }),
  ),
  elsewhere: z.object({ id: z.string(), name: z.string(), notes: z.number().int().positive() }).nullable(),
});
export type Library = z.infer<typeof Library>;

/** `library` is null until onboarding is finished (there is no goal to read the book for). */
export const LibraryResponse = z.object({ library: Library.nullable() });
export type LibraryResponse = z.infer<typeof LibraryResponse>;

export const LibrarySubjectParams = z.object({ subject: z.string().trim().min(1).max(60) }).strict();

export const libraryRoutes = {
  /** The Library of the subject the doctor's goal learns on. */
  library: route({ method: 'GET', path: '/v1/library', response: LibraryResponse, auth: true }),
  /** Another subject's Library (the pilot subject, while the doctor's own has no notes yet). Unknown subject: NOT_FOUND. */
  subjectLibrary: route({ method: 'GET', path: '/v1/library/:subject', params: LibrarySubjectParams, response: LibraryResponse, auth: true }),
} as const;
