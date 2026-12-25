import { z } from 'zod';
import { canonicalString } from './book-contents';
import { Slug } from './content-blocks';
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
 * A part numbered 0 stands for the chapters that sit in no part (a book whose contents were never imported). Where
 * parts are listed (Home, a part's switcher) it comes last, and only when some chapter sits in no part.
 * Names are the book's own, as printed; a note's title is ours.
 *
 * A subject may have several books with live notes (ADR-0040): `books` on Home lists them, `:subject` as a book's slug
 * asks for that one, and a specialty id or `own` for the first. A subject whose book has its contents but no note
 * published yet answers `book: null` on Home, and its other three routes are NOT_FOUND.
 */

const Count = z.number().int().nonnegative();
/** A part's number; 0 is "the chapters with no part". */
const PartNumber = z.number().int().min(0).max(999);
const SectionNumber = z.number().int().min(1).max(999);

/**
 * How much of a book, a part or a section there is and how much of it the doctor has read. `chapters` counts every
 * chapter, `chaptersWithNotes` those that have a live note or are covered by one (`coveredBy`). "To read" is `notes - read`; with High yield switched
 * on, `highYield - highYieldRead`.
 */
export const LibraryCounts = z.object({
  notes: Count,
  read: Count,
  highYield: Count,
  highYieldRead: Count,
  /**
   * The same four for "Up to 15 min" (ADR-0035 §3, {@link isShortNote}), so the filter combines with To read, Read and
   * High yield from the server's numbers. 0 from a server older than the filter.
   */
  short: Count.default(0),
  shortRead: Count.default(0),
  shortHighYield: Count.default(0),
  shortHighYieldRead: Count.default(0),
  chapters: Count,
  chaptersWithNotes: Count,
});
export type LibraryCounts = z.infer<typeof LibraryCounts>;

/**
 * A live note as the full-book Library lists it: the Library's note, and where it sits in the book. `part` and
 * `section` are the book's numbers; the inherited `sections` are the note's own headings ("In this note").
 */
export const LibraryNoteRow = LibraryNote.extend({
  highYield: z.boolean(),
  /** Other names a doctor may type for it (abbreviations, eponyms, old names), set at sign-off. Often empty. */
  aliases: z.array(z.string()),
  part: PartNumber,
  /** The book's section the note's chapter sits in; null in a part that has no sections. */
  section: SectionNumber.nullable(),
  /**
   * Billing's answer (R1-186, for the daily-limit screens, D-89): true when reading this note counts against this
   * doctor's free daily minutes right now, so once they are used up it opens only as far as the doctor had already
   * read and goes no further (402 `METER_LIMIT` past that, billing.md). False when it never does: the taster (free and
   * never metered), or every note for a doctor with an open plan or a grant. It says nothing about how much is left
   * today; that is the meter's (`GET /v1/meter`).
   *
   * Defaults to true when a reply leaves it out (a server older than R1-186): the app then never promises free
   * reading the server may refuse. That costs little a doctor can see, because the limit screens follow the meter's
   * state too, and a doctor with a plan never reaches `limit`. The taster is also known from `/v1/today`, which flags it
   * (`TodayTopic.taster`), so the app opens it at the limit even when a row reads true or no row has named it; any other
   * note a row leaves out is drawn held at the limit, and a tap on it shows the limit sheet, not the note. So the app
   * shows the limit mark only when the meter's state is `lastFive` or `limit`, never from `metered` alone (an older
   * server's rows all read true, a plan holder's too).
   */
  metered: z.boolean().default(true),
  /** The section the doctor stopped in, for a note they are part-way through (`minutesLeft` is set); else null. */
  stoppedAt: z.string().nullable().default(null),
});
export type LibraryNoteRow = z.infer<typeof LibraryNoteRow>;

/** "Up to 15 min" (ADR-0035 §3): the note fits in a break of this length. */
export const SHORT_NOTE_MINUTES = 15;
/** By the time LEFT in a note begun, else by its whole length (a read note too: that is what reading it again takes). */
export const isShortNote = (n: { minutes: number; minutesLeft: number | null }): boolean => (n.minutesLeft ?? n.minutes) <= SHORT_NOTE_MINUTES;

/** One of a note's sections with its minutes at the doctor's depth and how much of it is behind them, 0 to 1. */
export const SectionProgress = z.object({ title: z.string(), minutes: Count, read: z.number().min(0).max(1) });
export type SectionProgress = z.infer<typeof SectionProgress>;

const SubjectRef = Library.shape.subject;
const BookRef = Library.shape.book.unwrap();
const PartRef = z.object({ number: PartNumber, /** Null only for part 0. */ title: z.string().nullable() });

/**
 * A chapter's pages in the book. `to` equals `from` for a chapter one page long; it is null ONLY when the chapter's
 * last page is not known (the book's last chapter), which then holds every page from its first.
 * The whole is null while the book's pages are not checked against the print: no page is shown, and Find by page finds none.
 */
export const ChapterPages = z
  .object({ from: z.number().int().positive(), to: z.number().int().positive().nullable() })
  .refine((p) => p.to === null || p.to >= p.from, { message: 'a chapter ends on or after its first page', path: ['to'] })
  .nullable();
export type ChapterPages = z.infer<typeof ChapterPages>;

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
  /**
   * Every book of the subject with live notes, `book` among them, in the order the plan reads them (ADR-0040): its
   * counts, whether it holds today's topic, and `left`: the minutes left of the note the doctor last left open in it (null
   * when there is none). Empty when `book` is null, and from a server older than this field.
   */
  books: z.array(BookRef.extend({ notes: Count, read: Count, today: z.boolean(), left: Count.nullable().default(null) })).default([]),
  elsewhere: Library.shape.elsewhere,
  /**
   * The `hash` of this book's {@link LibraryContents} now; null exactly when `book` is. The app fetches the contents
   * again only when it differs from the `hash` it holds.
   */
  contentsHash: z.string().nullable(),
  counts: LibraryCounts,
  /** The note to carry on with: the unfinished note the doctor read in most recently. Null when there is none. */
  continue: LibraryNoteRow.extend({
    /** Its sections in order, their minutes adding up to the note's; empty when the note has none. */
    progress: z.array(SectionProgress).default([]),
  }).nullable(),
  /** Today's topic and the part that holds it. Null in another subject's book, and when Today offers no topic. */
  today: z.object({ slug: Slug, title: z.string(), part: PartNumber }).nullable(),
  /** Every part in book order, even one with no notes yet. */
  parts: z.array(PartRef.extend({ counts: LibraryCounts, /** Today's topic is in this part. */ today: z.boolean() })),
  /**
   * "Where you stand": every high-yield note not started (state `new`), in the order the doctor's plan reaches them,
   * then those it never reaches, in book order (book order throughout in another subject's book); and the first
   * three as rows. "Show all" lists the rest from the contents and states the app holds.
   */
  stand: z.object({ slugs: z.array(Slug), first: z.array(LibraryNoteRow).max(3) }),
});
export type LibraryHome = z.infer<typeof LibraryHome>;

/** A chapter with no note yet points at the nearest note (`nearestNotes`, ./library-find), so it is never a dead end (rule 4). */
export const NearestNote = z.object({
  slug: Slug,
  title: z.string(),
  chapter: z.number().int(),
  part: PartNumber,
  /** The doctor's estimate for it, as on its own row. */
  minutes: z.number().int().positive(),
});

/**
 * The note that covers a chapter with no note of its own (`topic.alsoCovers`): the chapter shows as covered and opens
 * this note. Where it sits is the note's own chapter and part.
 */
export const CoveringNote = NearestNote;
export type CoveringNote = z.infer<typeof CoveringNote>;

/**
 * One part: its sections (none in a part the book does not divide), then every chapter in book order with its notes.
 * Not paged: the largest part of Harrison's has 117 chapters; the list is windowed on the device.
 */
export const LibraryPart = z.object({
  subject: SubjectRef,
  own: z.boolean(),
  book: BookRef,
  number: PartNumber,
  /** Null only for part 0. */
  title: z.string().nullable(),
  counts: LibraryCounts,
  /** Today's topic when it is in this part, with its section (null in a part with no sections). */
  today: z.object({ slug: Slug, title: z.string(), section: SectionNumber.nullable() }).nullable(),
  sections: z.array(
    z.object({
      number: SectionNumber,
      title: z.string(),
      counts: LibraryCounts,
      /** The section's first and last chapter numbers ("Ch 126–141"). */
      from: z.number().int(),
      to: z.number().int(),
    }),
  ),
  chapters: z.array(
    z.object({
      number: z.number().int(),
      title: z.string(),
      pages: ChapterPages,
      section: SectionNumber.nullable(),
      /** The chapter's live notes in order; empty for a chapter with no note yet. */
      notes: z.array(LibraryNoteRow),
      /**
       * Set only when `notes` is empty: the live note that covers this chapter (it lists it in `topic.alsoCovers`).
       * Null otherwise, and from a server older than this field.
       */
      coveredBy: CoveringNote.nullable().default(null),
      /** Set only when `notes` is empty and no note covers it; null when the book has no live note at all. */
      nearest: NearestNote.nullable(),
    }),
  ),
  /** Every part of the book in book order, with how much of it is read: the head's part switcher. */
  parts: z.array(PartRef.extend({ notes: Count, read: Count })),
});
export type LibraryPart = z.infer<typeof LibraryPart>;

/**
 * What Find needs of a book, lean enough to keep on the device (about 130 KB at 500 notes). The SAME for every
 * doctor: it carries nothing of theirs. `hash` is the SHA-256 (hex) of {@link canonicalLibraryContents}: it covers
 * every other field, so whatever changes what Find answers (an import, a note published, withdrawn or renamed, an
 * alias, a nearest note) changes it, and nothing else does.
 *
 * Checked as a whole: chapter numbers rise, a slug is used once, every note's chapter is among the chapters, the
 * notes are in book order, only the last chapter may have no last page, and a chapter's `coveredBy` is one of the notes. Hold it as it came (never change it in
 * place): `findInLibrary` indexes each contents object once.
 */
const LibraryContentsShape = z.object({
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
      pages: ChapterPages,
      /** For a chapter with no live note of its own: the live note that covers it (`topic.alsoCovers`). Else null. */
      coveredBy: Slug.nullable().default(null),
      /** For a chapter with no live note and none covering it: the slug of the nearest note (`nearestNotes`, ./library-find). Else null. */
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
export const LibraryContents = LibraryContentsShape.superRefine((c, ctx) => {
  const say = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });
  const place = new Map<number, number>();
  c.chapters.forEach((ch, i) => {
    if (i > 0 && ch.number <= c.chapters[i - 1]!.number) say(['chapters', i, 'number'], 'chapter numbers rise through the book');
    if (ch.pages?.to === null && i !== c.chapters.length - 1) say(['chapters', i, 'pages', 'to'], 'only the last chapter may have no last page');
    place.set(ch.number, i);
  });
  const slugs = new Set<string>();
  c.notes.forEach((n, i) => {
    if (slugs.has(n.slug)) say(['notes', i, 'slug'], `"${n.slug}" is listed twice`);
    slugs.add(n.slug);
    if (!place.has(n.chapter)) say(['notes', i, 'chapter'], `chapter ${n.chapter} is not among the chapters`);
    else if (i > 0 && place.get(n.chapter)! < (place.get(c.notes[i - 1]!.chapter) ?? -1)) say(['notes', i], 'notes are in book order');
  });
  c.chapters.forEach((ch, i) => {
    if (ch.coveredBy !== null && !slugs.has(ch.coveredBy)) say(['chapters', i, 'coveredBy'], `"${ch.coveredBy}" is not among the notes`);
  });
});
export type LibraryContents = z.infer<typeof LibraryContents>;

/** The string whose SHA-256 is a contents answer's `hash`: every field but `hash`, keys sorted, no spaces. */
export const canonicalLibraryContents = (contents: Omit<LibraryContents, 'hash'> & { hash?: string }): string => {
  const rest: Record<string, unknown> = { ...contents };
  delete rest.hash;
  return canonicalString(rest);
};

/**
 * The doctor's own state, time and score in every live note of the book: what a Find row adds to the contents.
 * Read when Find opens. A note the contents hold and this does not (published between the two reads) is shown as
 * `new` with no minutes until the states are read again; a slug the contents do not hold is ignored.
 */
export const LibraryStates = z.object({
  notes: z.array(
    z.object({
      slug: Slug,
      state: NoteState,
      minutes: z.number().int().positive(),
      minutesLeft: z.number().int().positive().nullable(),
      /** As on the note's row: quick checks answered, and how many of those were right ("4 of 5 right"). */
      checksAnswered: Count,
      checksRight: Count,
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

/** `own`: the subject the doctor's goal learns on. Otherwise a specialty id, or the slug of a book with live notes. */
export const LIBRARY_OWN_SUBJECT = 'own';
export const LibraryBookParams = z.object({ subject: z.string().trim().min(1).max(64) }).strict();
/** A part number in a path: digits only, no sign, exponent, spaces or leading zero ("0", "5", "20"). */
export const LibraryPartParams = z
  .object({ subject: z.string().trim().min(1).max(64), number: z.string().regex(/^(0|[1-9]\d{0,2})$/).transform(Number) })
  .strict();

/**
 * The four routes of the full-book Library. Unknown subject or part: NOT_FOUND. A subject with no book: home answers
 * (with `book: null` and `elsewhere`), the other three are NOT_FOUND.
 */
export const libraryBookRoutes = {
  libraryHome: route({ method: 'GET', path: '/v1/library/subjects/:subject/home', params: LibraryBookParams, response: LibraryHomeResponse, auth: true }),
  libraryPart: route({ method: 'GET', path: '/v1/library/subjects/:subject/parts/:number', params: LibraryPartParams, response: LibraryPartResponse, auth: true }),
  libraryContents: route({ method: 'GET', path: '/v1/library/subjects/:subject/contents', params: LibraryBookParams, response: LibraryContentsResponse, auth: true }),
  libraryStates: route({ method: 'GET', path: '/v1/library/subjects/:subject/states', params: LibraryBookParams, response: LibraryStatesResponse, auth: true }),
} as const;
