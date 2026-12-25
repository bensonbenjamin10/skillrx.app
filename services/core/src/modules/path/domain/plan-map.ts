import type { BookToc } from '@skillrx/contracts';

/**
 * What a plan is laid over (ADR-0039): the live notes of every book of the doctor's subject, as one map. `book` is the
 * first of them. Each chapter carries `bookAt`, its book's place among them (absent: the first), because two books
 * both have a Chapter 1: order chapters with {@link inOrder}, never by their number alone.
 */
export interface PlanMap {
  book: BookToc['book'];
  chapters: Array<BookToc['chapters'][number] & { bookAt?: number }>;
}

/** The books' maps as one, in their order; null for none. One book alone is its own map. */
export function joinBooks(maps: readonly BookToc[]): PlanMap | null {
  if (!maps.length) return null;
  return { book: maps[0]!.book, chapters: maps.flatMap((m, at) => (at === 0 ? m.chapters : m.chapters.map((c) => ({ ...c, bookAt: at })))) };
}

/** Chapters in the order they are read: the first book's by number, then the next book's. */
export const inOrder = (a: { number: number; bookAt?: number }, b: { number: number; bookAt?: number }): number => (a.bookAt ?? 0) - (b.bookAt ?? 0) || a.number - b.number;
