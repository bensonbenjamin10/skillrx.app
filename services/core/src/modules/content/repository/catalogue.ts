import type { SegmentId } from '@skillrx/contracts';
import type { BookRecord, ChapterRecord } from '../domain/model';
import type { Actor } from './topics';

/** A live topic as the table of contents lists it (from the live version's document). */
export interface TocTopic {
  slug: string;
  title: string;
  order: number;
  highYield: boolean;
  segments: Array<{ segment: SegmentId; minutes: number }>;
  version: number;
  /** The level-1 headings, in order. */
  sections: string[];
  /** The number of in-note question blocks. */
  checks: number;
  /** Who signed the live version off, as the trust line names them, and when. */
  reviewedBy: string;
  reviewedAt: Date | null;
  /** How long the note has been there to read: its first sign-off since it was last withdrawn (a revision does not move it). */
  liveSince: Date | null;
  /** Other names a doctor may type for it (`topic.aliases`); empty when the note has none. */
  aliases: string[];
  /** Other chapters of the book it covers (`topic.alsoCovers`); empty when it covers only its own. */
  alsoCovers: number[];
}

/** A chapter in a book's table of contents, with the numbers of the part and section it sits in (null: in none). */
export type TocChapter = ChapterRecord & { partNumber: number | null; sectionNumber: number | null; topics: TocTopic[] };

/** A book's numbered parts in order, each with its sections in order. */
export type BookParts = Array<{ number: number; title: string; sections: Array<{ number: number; title: string }> }>;

export interface AuditRecord {
  at: Date;
  actorId: string;
  action: string;
  target: string;
  version: number | null;
  detail: Record<string, unknown>;
  traceId: string;
}

/** What an admin saves of a book. `pagesVerified` undefined: keep what the book has (true on a new one). */
export type BookFields = { title: string; edition: string; shortLabel: string; specialtyId: string; pagesVerified?: boolean };

/** Port: books, chapters, the table of contents and the audit trail. Implemented by catalogue.repository.ts. */
export interface Catalogue {
  book(slug: string): Promise<BookRecord | null>;
  chapter(bookSlug: string, number: number): Promise<{ book: BookRecord; chapter: ChapterRecord } | null>;
  /**
   * Creates or updates a book by slug, with an audit row when anything changed. Refused, with nothing written:
   * `'placeholders'` (its pages are to count as verified while two chapters start on one page) and `'names-pages'` (they
   * are to be hidden while a live note or a draft names one).
   */
  upsertBook(slug: string, b: BookFields, actor: Actor, now: Date): Promise<{ book: BookRecord; changed: boolean } | 'placeholders' | 'names-pages'>;
  /**
   * Creates or updates a chapter of an existing book; null when the book does not exist. `'imported'`: the book's
   * contents were imported from its contents file, so its chapters are changed there and nowhere else; nothing is written.
   */
  upsertChapter(
    bookSlug: string,
    number: number,
    /** `part` undefined: keep the part the chapter has (none on a new chapter). */
    c: { title: string; pageFrom: number; pageTo: number | null; part?: string | null },
    actor: Actor,
    now: Date,
  ): Promise<{ chapter: ChapterRecord; changed: boolean } | 'imported' | null>;
  /** Every book, with how many of its topics are live and when it was added. */
  books(): Promise<Array<BookRecord & { liveTopics: number; createdAt: Date }>>;
  /** A book's chapters, each with its live topics in order; null when there is no such book. */
  toc(bookSlug: string): Promise<{ book: BookRecord; chapters: TocChapter[] } | null>;
  /**
   * Which chapters the book has, and every note whose live version or draft covers other chapters (`topic.alsoCovers`),
   * each version listed on its own. Null when there is no such book.
   */
  coverage(bookSlug: string): Promise<{ chapters: number[]; covers: Array<{ slug: string; alsoCovers: number[] }> } | null>;
  /** The book's numbered parts and their sections; empty for a book whose contents were never imported. */
  parts(bookId: string): Promise<BookParts>;
  /**
   * Stores the summary (`meta`, `outline`, `checks`) of up to `limit` versions that have none, of any status, oldest
   * first, derived from their documents by `summaryOf`. Answers how many it stored; null when another instance is
   * doing this now.
   */
  fillSummaries(limit: number): Promise<number | null>;
  /** The newest audit rows first. */
  audit(limit: number): Promise<AuditRecord[]>;
}
export const CATALOGUE = Symbol('CATALOGUE');
