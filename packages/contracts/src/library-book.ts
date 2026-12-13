import { z } from 'zod';
import { ReadPageRef, Slug } from './content-blocks';
import { Library, LibraryNote, NoteState } from './library';
import { route } from './route';

/**
 * The Library at full-book scale (R1-95; boards "The Library at full-book scale", rules 10 and 11): a book of 20
 * parts, 492 chapters and 500 notes, read a screen at a time.
 *
 * - **Home** asks for the parts and the doctor's counts ({@link LibraryHome}).
 * - **A part** asks for itself: its sections, EVERY chapter with or without notes, and the notes ({@link LibraryPart}).
 * - **Find** runs on the device (`findInLibrary`, ./library-find) over the book's contents, which are the same for
 *   every doctor and change only when a note is published ({@link LibraryContents}, kept by its `hash`), joined to
 *   the doctor's own states ({@link LibraryStates}).
 *
 * A part numbered 0 stands for the chapters that sit in no part (a book whose contents were never imported).
 * Names are the book's own, as printed; a note's title is ours.
 */

const Count = z.number().int().nonnegative();
/** A part's number; 0 is "the chapters with no part". */
const PartNumber = z.number().int().min(0).max(999);
const SectionNumber = z.number().int().min(1).max(999);

/**
 * How much of a book, a part or a section there is and how much of it the doctor has read. `chapters` counts every
 * chapter, `chaptersWithNotes` those that have a live note. "To read" is `notes - read`; with High yield switched
 * on, `highYield - highYieldRead`.
 */
export const LibraryCounts = z.object({
  notes: Count,
  read: Count,
  highYield: Count,
  highYieldRead: Count,
  chapters: Count,
  chaptersWithNotes: Count,
});
export type LibraryCounts = z.infer<typeof LibraryCounts>;

/** A live note as the full-book Library lists it: the Library's note, and where it sits in the book. */
export const LibraryNoteRow = LibraryNote.extend({
  highYield: z.boolean(),
  /** Other names a doctor may type for it (abbreviations, eponyms, old names), set at sign-off. Often empty. */
  aliases: z.array(z.string()),
  part: PartNumber,
  /** Null in a part that has no sections. */
  section: SectionNumber.nullable(),
});
export type LibraryNoteRow = z.infer<typeof LibraryNoteRow>;

const SubjectRef = Library.shape.subject;
const BookRef = Library.shape.book.unwrap();
const PartRef = z.object({ number: PartNumber, /** Null only for part 0. */ title: z.string().nullable() });

/**
 * Home: the book's parts in book order, each with its counts, and where the doctor stands.
 * `book` null (then `parts` is empty, the counts are 0 and `contentsHash` is null): nothing is published for the
 * subject yet; `elsewhere` then names a subject that has notes, as in the Library today.
 */
export const LibraryHome = z.object({
  subject: SubjectRef,
  /** The subject the doctor's goal learns on (only then can a note be `today`). */
  own: z.boolean(),
  book: BookRef.nullable(),
  elsewhere: Library.shape.elsewhere,
  /** The `hash` of this book's {@link LibraryContents} now. The app fetches the contents again only when it differs. */
  contentsHash: z.string().nullable(),
  counts: LibraryCounts,
  /** The note to carry on with: the unfinished note the doctor read in most recently. Null when there is none. */
  continue: LibraryNoteRow.nullable(),
  /** Today's topic and the part that holds it. Null in another subject's book, and when Today offers no topic. */
  today: z.object({ slug: Slug, title: z.string(), part: PartNumber }).nullable(),
  /** Every part, even one with no notes yet. Part 0 is listed (last) only when some chapter sits in no part. */
  parts: z.array(PartRef.extend({ ...LibraryCounts.shape, /** Today's topic is in this part. */ today: z.boolean() })),
  /**
   * "Where you stand": every high-yield note not started (state `new`), in the order the doctor's plan reaches them
   * (book order in another subject's book), and the first three as rows.
   */
  stand: z.object({ slugs: z.array(Slug), first: z.array(LibraryNoteRow).max(3) }),
});
export type LibraryHome = z.infer<typeof LibraryHome>;

/** A chapter with no note yet points at the nearest note, so it is never a dead end (rule 4). */
export const NearestNote = z.object({
  slug: Slug,
  title: z.string(),
  chapter: z.number().int(),
  part: PartNumber,
  /** The doctor's estimate for it, as on its own row. */
  minutes: z.number().int().positive(),
});

/**
 * One part: its sections (none in a part the book does not divide), then every chapter in book order with its notes.
 * Not paged: the largest part of Harrison's has 117 chapters; the list is windowed on the device.
 */
export const LibraryPart = z.object({
  subject: SubjectRef,
  own: z.boolean(),
  book: BookRef,
  part: PartRef.extend(LibraryCounts.shape),
  /** Today's topic when it is in this part, with its section (null in a part with no sections). */
  today: z.object({ slug: Slug, title: z.string(), section: SectionNumber.nullable() }).nullable(),
  sections: z.array(
    z.object({
      number: SectionNumber,
      title: z.string(),
      ...LibraryCounts.shape,
      /** The section's first and last chapter numbers ("Ch 126–141"). */
      from: z.number().int(),
      to: z.number().int(),
    }),
  ),
  chapters: z.array(
    z.object({
      number: z.number().int(),
      title: z.string(),
      /** `to` is left out for the book's last chapter when its last page is not known. */
      pages: ReadPageRef,
      section: SectionNumber.nullable(),
      /** The chapter's live notes in order; empty for a chapter with no note yet. */
      notes: z.array(LibraryNoteRow),
      /** Set only when `notes` is empty; null when the book has no live note at all. */
      nearest: NearestNote.nullable(),
    }),
  ),
  /** Every part of the book, by number and name: the head's part switcher. */
  parts: z.array(PartRef),
});
export type LibraryPart = z.infer<typeof LibraryPart>;

/**
 * What Find needs of a book, lean enough to keep on the device (about 130 KB at 500 notes). The SAME for every
 * doctor: it carries nothing of theirs, and `hash` names it (it changes when the contents are imported again or a
 * note is published, withdrawn or renamed).
 */
export const LibraryContents = z.object({
  hash: z.string(),
  book: BookRef,
  /** The numbered parts in book order (part 0 is never listed here; a chapter may still say `part: 0`). */
  parts: z.array(
    z.object({
      number: PartNumber,
      title: z.string(),
      sections: z.array(z.object({ number: SectionNumber, title: z.string(), from: z.number().int(), to: z.number().int() })),
    }),
  ),
  /** Every chapter in book order. */
  chapters: z.array(
    z.object({
      number: z.number().int(),
      title: z.string(),
      part: PartNumber,
      section: SectionNumber.nullable(),
      pages: ReadPageRef,
      /** For a chapter with no live note: the slug of the nearest note (see `nearestNote`, ./library-find). */
      nearest: Slug.nullable(),
    }),
  ),
  /** Every live note in book order (chapter, then its place in the chapter). */
  notes: z.array(
    z.object({
      slug: Slug,
      title: z.string(),
      chapter: z.number().int(),
      aliases: z.array(z.string()),
      highYield: z.boolean(),
      checks: Count,
    }),
  ),
});
export type LibraryContents = z.infer<typeof LibraryContents>;

/** The doctor's own state and time in every live note of the book: what a Find row adds to the contents. */
export const LibraryStates = z.object({
  notes: z.array(
    z.object({
      slug: Slug,
      state: NoteState,
      minutes: z.number().int().positive(),
      minutesLeft: z.number().int().positive().nullable(),
    }),
  ),
});
export type LibraryStates = z.infer<typeof LibraryStates>;

/** Each answer is null until onboarding is finished (there is no goal to read a book for), as `/v1/library` is. */
export const LibraryHomeResponse = z.object({ home: LibraryHome.nullable() });
export type LibraryHomeResponse = z.infer<typeof LibraryHomeResponse>;
export const LibraryPartResponse = z.object({ part: LibraryPart.nullable() });
export type LibraryPartResponse = z.infer<typeof LibraryPartResponse>;
export const LibraryContentsResponse = z.object({ contents: LibraryContents.nullable() });
export type LibraryContentsResponse = z.infer<typeof LibraryContentsResponse>;
export const LibraryStatesResponse = z.object({ states: LibraryStates.nullable() });
export type LibraryStatesResponse = z.infer<typeof LibraryStatesResponse>;

/** `own`: the subject the doctor's goal learns on. Otherwise a specialty id. */
export const LIBRARY_OWN_SUBJECT = 'own';
export const LibraryBookParams = z.object({ subject: z.string().trim().min(1).max(60) }).strict();
export const LibraryPartParams = z.object({ subject: z.string().trim().min(1).max(60), number: z.coerce.number().int().min(0).max(999) }).strict();

/**
 * The four routes of the full-book Library. Declared here so the screens can be written against them; they join
 * `routes` (and are served) with R1-95b. Unknown subject or part: NOT_FOUND. A subject with no book: home answers
 * (with `book: null` and `elsewhere`), the other three are NOT_FOUND.
 */
export const libraryBookRoutes = {
  libraryHome: route({ method: 'GET', path: '/v1/library/subjects/:subject/home', params: LibraryBookParams, response: LibraryHomeResponse, auth: true }),
  libraryPart: route({ method: 'GET', path: '/v1/library/subjects/:subject/parts/:number', params: LibraryPartParams, response: LibraryPartResponse, auth: true }),
  libraryContents: route({ method: 'GET', path: '/v1/library/subjects/:subject/contents', params: LibraryBookParams, response: LibraryContentsResponse, auth: true }),
  libraryStates: route({ method: 'GET', path: '/v1/library/subjects/:subject/states', params: LibraryBookParams, response: LibraryStatesResponse, auth: true }),
} as const;
