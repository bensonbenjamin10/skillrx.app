import type { ContentsImportCounts } from '@skillrx/contracts';
import type { ImportPlan, StoredContents, StoredNote } from '../domain/contents-import';
import type { Actor } from './topics';

/** What an import writes: the plan, and the audit row's detail. Null: refuse, the stored contents moved. */
export type ImportDecision = { plan: ImportPlan; detail: Record<string, unknown> } | null;

/** Port: a book's numbered contents (parts, sections, chapters) as a whole. Implemented by contents.repository.ts. */
export interface BookContentsStore {
  /** What is stored of the book, the notes that hang off its chapters, and whether its pages are checked; null when there is no such book. */
  read(bookSlug: string): Promise<{ stored: StoredContents; notes: StoredNote[]; pagesVerified: boolean } | null>;
  /** The book's last contents import, from the audit trail; null when there was none. */
  lastImport(bookSlug: string): Promise<{ hash: string; at: Date } | null>;
  /**
   * Under a lock on the book, in one transaction: reads what is stored, asks `decide` what to write, and writes it
   * with ONE audit row. A plan that changes nothing writes nothing, audit row included. Nothing is deleted.
   */
  import(
    bookSlug: string,
    decide: (stored: StoredContents, notes: StoredNote[]) => ImportDecision,
    actor: Actor,
    now: Date,
  ): Promise<'no-book' | 'stale' | { changed: boolean; counts: ContentsImportCounts }>;
}
export const BOOK_CONTENTS = Symbol('BOOK_CONTENTS');

/** The audit action of a contents import. */
export const CONTENTS_IMPORT_ACTION = 'content.book.contents.import';
