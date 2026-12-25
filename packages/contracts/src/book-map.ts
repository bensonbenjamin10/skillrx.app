import type { BookToc } from './content';
import type { ChapterPages } from './library-book';

/**
 * A whole book as the Library at full-book scale reads it (R1-95): the numbered parts and their sections, EVERY
 * chapter (with or without a live note) with the part and section it sits in, and the live notes. Content answers it
 * through its service; it is passed between contexts in process and never goes on the wire as it is.
 *
 * `partNumber` null: the chapter sits in no part (a book whose contents were never imported). `part` is the same
 * part by its printed name, as the planner's map keeps it.
 */
export type BookMapTopic = BookToc['chapters'][number]['topics'][number] & {
  /** Other names a doctor may type for the note (`topic.aliases` of the live version); empty when it has none. */
  aliases: string[];
  /** Other chapters of the book the note covers (`topic.alsoCovers` of the live version); empty when it has none. */
  alsoCovers: number[];
};

export interface BookMap {
  book: BookToc['book'];
  parts: Array<{ number: number; title: string; sections: Array<{ number: number; title: string }> }>;
  /** In book order. */
  chapters: Array<{
    number: number;
    title: string;
    part: string | null;
    partNumber: number | null;
    sectionNumber: number | null;
    pages: ChapterPages;
    /** The chapter's live notes in order; empty when it has none. */
    topics: BookMapTopic[];
  }>;
}

/**
 * The planner's map of the same book: only the chapters that have a live note, as content's `liveMaps` answers it
 * (but for a last page content filled in for a chapter saved without one, which no plan reads). So a screen that
 * reads the whole book lays the same plan as Today and the Path, from one read.
 */
export function tocOfBook(map: BookMap): BookToc {
  return {
    book: map.book,
    chapters: map.chapters
      .filter((c) => c.topics.length > 0)
      .map((c) => ({
        number: c.number,
        title: c.title,
        part: c.part,
        pages: c.pages && { from: c.pages.from, ...(c.pages.to !== null ? { to: c.pages.to } : {}) },
        topics: c.topics.map(({ aliases: _aliases, alsoCovers: _alsoCovers, ...t }) => t),
      })),
  };
}
