import type { LibraryHome } from '@skillrx/contracts';
import { severalOf, type ShelfBook } from './shelf';

/** The names of a subject's books as last answered, kept with the subject they are of. */
export interface KeptBooks {
  subject: string;
  /** The subject is the doctor's own. */
  own: boolean;
  books: ShelfBook[];
}

export const keptOf = (home: LibraryHome | null): KeptBooks | null => (home ? { subject: home.subject.id, own: home.own, books: severalOf(home) } : null);

/**
 * The book asked for, first of: the one the page's address names, unless the goal has changed since the page opened
 * (`stale`); the one last chosen in this run of the app; the one this page already opened on (`opened`), so a page
 * never changes book by itself when today's note moves to another. Null: the server opens the one with today's note.
 */
export const slugOf = (o: { named: string | null; stale: boolean; chosen: string | null; opened: string | null }): string | null => (o.stale ? null : o.named) ?? o.chosen ?? (o.stale ? null : o.opened);

/** The names to stand while a book loads or when it does not: only those of the subject on the page. */
export function namesFor(kept: KeptBooks | null, slug: string | null, subject: string | null): ShelfBook[] {
  if (!kept) return [];
  if (slug !== null) return kept.books.some((b) => b.slug === slug) ? kept.books : [];
  return (subject === null ? kept.own : kept.subject === subject) ? kept.books : [];
}

/** The names over a book that has loaded: the last answer's when it is of the same subject, since a page kept from earlier has older counts. */
export const namesOver = (home: LibraryHome, kept: KeptBooks | null): ShelfBook[] => (kept?.subject === home.subject.id && kept.books.length > 1 && kept.books.some((b) => b.slug === home.book?.slug) ? kept.books : severalOf(home));
