import { Inject, Injectable } from '@nestjs/common';
import type { BookMap, BookToc } from '@skillrx/contracts';
import { ReaderService } from './reader.service';

/**
 * The live topic map of a specialty's textbook, for the path planner (R1-06): the book with that specialty that has
 * the most live topics, with its chapters and live topics in order. Only signed-off, live versions; null when nothing
 * is published for the specialty yet. Other contexts read the map here, never content's tables.
 */
@Injectable()
export class TopicMapService {
  constructor(@Inject(ReaderService) private readonly reader: ReaderService) {}

  async liveMap(specialtyId: string): Promise<BookToc | null> {
    const slug = await this.liveBookSlug(specialtyId);
    return slug ? this.reader.toc(slug) : null;
  }

  /**
   * The same book, whole (R1-95): its parts and sections and every chapter, with or without a live note.
   * `tocOfBook` of it is what {@link liveMap} answers. Null when nothing is published for the specialty yet.
   */
  async liveBook(specialtyId: string): Promise<BookMap | null> {
    const slug = await this.liveBookSlug(specialtyId);
    return slug ? this.reader.map(slug) : null;
  }

  private async liveBookSlug(specialtyId: string): Promise<string | null> {
    const { books } = await this.reader.books();
    return books.filter((b) => b.specialtyId === specialtyId).sort((a, b) => b.liveTopics - a.liveTopics || a.slug.localeCompare(b.slug))[0]?.slug ?? null;
  }
}
