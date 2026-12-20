import { z } from 'zod';
import { BookContentsFile } from './book-contents';
import { Slug } from './content-blocks';

/**
 * The import of a book's contents file (R1-94): two steps, as every admin write that learners can see. The preview
 * reads the file and the stored book and says what would change, writing nothing; the import takes the same file with
 * the two fingerprints the preview answered and writes it in one transaction, or refuses when either has moved.
 * Both refuse a file that is not the reviewed one this build records (`REVIEWED_CONTENTS`).
 *
 * Nothing is ever deleted by an import, and no note is touched: a version keeps the chapter title and pages it was
 * signed off with until it is replaced.
 */
const Sha = z.string().regex(/^[0-9a-f]{64}$/);

/** A chapter as stored, or as the file would leave it. `part`: the part's printed name; `partNumber` and `section`: null when it sits in none. */
export const ContentsChapterState = z.object({
  title: z.string(),
  part: z.string().nullable(),
  partNumber: z.number().int().nullable(),
  section: z.number().int().nullable(),
  pageFrom: z.number().int(),
  /** Null: open-ended (the book's last chapter). */
  pageTo: z.number().int().nullable(),
});
export type ContentsChapterState = z.infer<typeof ContentsChapterState>;

const Count = z.number().int().nonnegative();
/** `total`: what the file holds. `added`: not stored yet. `changed`: stored, and the file says otherwise. */
const Tally = z.object({ total: Count, added: Count, changed: Count });

export const ContentsImportCounts = z.object({
  parts: Tally,
  sections: Tally,
  chapters: Tally,
  /** Chapters that are stored and that the file does not name. They stay as they are. */
  kept: Count,
});
export type ContentsImportCounts = z.infer<typeof ContentsImportCounts>;

export const ContentsWarningKind = z.enum([
  /** A live note or a draft was written with pages outside its chapter's new pages. */
  'notePages',
  /** A live note or a draft was written under the chapter's old title. */
  'noteChapterTitle',
  /** A part's name is no longer any part's name: a doctor's "read this part first" choice is kept by the name. */
  'partRenamed',
  /** A stored part, section or chapter is not in the file. It stays. */
  'notInFile',
]);

export const ContentsWarning = z.object({
  kind: ContentsWarningKind,
  chapter: z.number().int().nullable(),
  topic: Slug.nullable(),
  /** A whole sentence, for the admin's card. */
  message: z.string(),
});
export type ContentsWarning = z.infer<typeof ContentsWarning>;

export const ContentsChapterChange = z.object({
  number: z.number().int(),
  /** Null: the chapter is new. */
  before: ContentsChapterState.nullable(),
  after: ContentsChapterState,
  /** Notes that hang off the chapter now. */
  notes: z.object({ live: Count, drafts: Count }),
});
export type ContentsChapterChange = z.infer<typeof ContentsChapterChange>;

/** How many chapters without notes a preview lists; every chapter with notes is always listed. */
export const CONTENTS_PREVIEW_ROWS = 60;
/** How many warnings a preview carries. */
export const CONTENTS_PREVIEW_WARNINGS = 200;

export const ContentsPreview = z.object({
  book: Slug,
  /** The SHA-256 of the file as imported (its slug, parts, sections and chapters). */
  hash: Sha,
  /** The SHA-256 of what this preview was made against: the book's stored contents and the notes that hang off them. */
  base: Sha,
  /** True when importing this file would change nothing. */
  unchanged: z.boolean(),
  counts: ContentsImportCounts,
  /** Parts that are new (`was` null) or renamed. */
  parts: z.array(z.object({ number: z.number().int(), title: z.string(), was: z.string().nullable() })),
  /**
   * Every chapter that has notes, whatever happens to it; then chapters that change; then new ones: of those without
   * notes, {@link CONTENTS_PREVIEW_ROWS} at most, with `more` saying how many are not listed.
   */
  chapters: z.array(ContentsChapterChange),
  more: Count,
  /** {@link CONTENTS_PREVIEW_WARNINGS} at most; `warningsLeftOut` says how many more there are. */
  warnings: z.array(ContentsWarning),
  warningsLeftOut: Count,
});
export type ContentsPreview = z.infer<typeof ContentsPreview>;

export const ContentsImportBody = z.object({ file: BookContentsFile, hash: Sha, base: Sha }).strict();
export type ContentsImportBody = z.infer<typeof ContentsImportBody>;

export const ContentsImportResult = z.object({
  book: Slug,
  hash: Sha,
  /** False: the stored contents already were this file; nothing was written. */
  changed: z.boolean(),
  counts: ContentsImportCounts,
});
export type ContentsImportResult = z.infer<typeof ContentsImportResult>;

/** A book's contents as stored, for an admin to look at. */
export const StoredBookContents = z.object({
  book: Slug,
  /** The last import, from the audit trail; null when the book's contents were never imported. */
  imported: z.object({ hash: Sha, at: z.iso.datetime() }).nullable(),
  parts: z.array(
    z.object({
      number: z.number().int(),
      title: z.string(),
      chapters: Count,
      sections: z.array(z.object({ number: z.number().int(), title: z.string(), chapters: Count })),
    }),
  ),
  chapters: z.array(
    ContentsChapterState.extend({
      number: z.number().int(),
      notes: z.object({ live: Count, drafts: Count }),
      /** The notes whose live version or draft also covers this chapter (`topic.alsoCovers`), each version once. */
      coveredBy: z.array(z.object({ slug: Slug, kind: z.enum(['live', 'draft']) })).default([]),
    }),
  ),
});
export type StoredBookContents = z.infer<typeof StoredBookContents>;
