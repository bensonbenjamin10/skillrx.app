import { Inject, Injectable } from '@nestjs/common';
import type { BookToc } from '@skillrx/contracts';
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
    const { books } = await this.reader.books();
    const book = books.filter((b) => b.specialtyId === specialtyId).sort((a, b) => b.liveTopics - a.liveTopics || a.slug.localeCompare(b.slug))[0];
    return book ? this.reader.toc(book.slug) : null;
  }
}
