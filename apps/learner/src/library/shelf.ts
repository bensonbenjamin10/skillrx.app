import type { LibraryHome } from '@skillrx/contracts';

/**
 * The books of a subject that has several (ADR-0040; boards "Library: two books in one subject"): what stands under each
 * one's name. A subject with one book shows no names, so none of this. Every number is the server's.
 */
export type ShelfBook = LibraryHome['books'][number];

/** The books to choose from; none in a subject with one book (or an answer from a server older than the list). */
export const severalOf = (home: Pick<LibraryHome, 'books'> | null | undefined): ShelfBook[] => (home && home.books.length > 1 ? home.books : []);

const notes = (n: number) => `${n} ${n === 1 ? 'note' : 'notes'}`;
/** "3 of 9 read" once a note is read, else "9 notes". */
const count = (b: ShelfBook) => (b.read > 0 ? `${b.read} of ${b.notes} read` : notes(b.notes));

/**
 * The line under a book's name. The open book says how much of it is read. Another says what waits in it: the minutes
 * left of a note begun there (`dot`), else "Today" when today's note is there (`today`), beside its count.
 */
export function bookTally(b: ShelfBook, chosen: boolean): { dot: boolean; today: boolean; text: string } {
  if (!chosen && b.left !== null) return { dot: true, today: false, text: `${b.left} min left` };
  return { dot: false, today: !chosen && b.today, text: count(b) };
}

/** The same in full, for a screen reader, which hears both what is begun and where today's note is. */
export function bookSpoken(b: ShelfBook): string {
  const read = b.read > 0 ? `${b.read} of ${notes(b.notes)} read` : notes(b.notes);
  return `${[b.title, read, b.left !== null ? `a note with ${b.left} ${b.left === 1 ? 'minute' : 'minutes'} left` : null, b.today ? 'today’s note is here' : null].filter(Boolean).join(', ')}.`;
}

/** Whether the book opens under a note to resume or start with, known before the book itself has loaded. */
export const leadsWithNote = (b: ShelfBook | undefined): boolean => !!b && (b.left !== null || b.today);

/** "Williams Obstetrics or Williams Gynecology". */
export const anyOf = (names: string[]): string => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`);
