import { Inject, Injectable } from '@nestjs/common';
import type { BookMap, BookToc } from '@skillrx/contracts';
import { ReaderService } from './reader.service';

/**
 * The live topic maps of a specialty's textbooks, for the path planner (R1-06): every book with that specialty and a
 * live topic (ADR-0040), in the order the books were added, each with its chapters and live topics in order. Only
 * signed-off, live versions; empty when nothing is published for the specialty yet. Other contexts read the maps here,
 * never content's tables.
 */
@Injectable()
export class TopicMapService {
  constructor(@Inject(ReaderService) private readonly reader: ReaderService) {}

  async liveMaps(specialtyId: string): Promise<BookToc[]> {
    return Promise.all((await this.reader.booksOf(specialtyId)).map((slug) => this.reader.toc(slug)));
  }

  /**
   * The same books, whole (R1-95): their parts and sections and every chapter, with or without a live note.
   * `tocOfBook` of each is what {@link liveMaps} answers.
   */
  async liveBooks(specialtyId: string): Promise<BookMap[]> {
    return Promise.all((await this.reader.booksOf(specialtyId)).map((slug) => this.reader.map(slug)));
  }

  /** How many live notes each specialty has, over all its books, in one query. A specialty with none is left out. */
  async liveCounts(): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    for (const b of (await this.reader.books()).books) counts.set(b.specialtyId, (counts.get(b.specialtyId) ?? 0) + b.liveTopics);
    return counts;
  }

  /** The specialty of a book with live topics; null for any other slug. */
  async specialtyOfBook(slug: string): Promise<string | null> {
    return (await this.reader.books()).books.find((b) => b.slug === slug)?.specialtyId ?? null;
  }
}
