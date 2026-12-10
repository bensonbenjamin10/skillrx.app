import { Inject, Injectable } from '@nestjs/common';
import type { BookList, BookToc, TopicRead } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import { TOPICS, type Topics } from '../repository/topics';

/** Learners: the live, signed-off note of a topic, and the books' tables of contents. Never a draft. */
@Injectable()
export class ReaderService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
  ) {}

  async topic(slug: string): Promise<TopicRead> {
    const live = await this.topics.live(slug);
    // Never published, withdrawn and unknown look the same to a learner.
    if (!live || !live.version.signOff) throw new AppError('NOT_FOUND', 'This topic is not available.');
    const { document: d, version: v } = live;
    return {
      topic: { slug: live.slug, title: d.topic.title, highYield: d.topic.highYield, segments: d.topic.segments },
      version: { number: v.version, publishedAt: v.signOff!.at.toISOString() },
      trust: {
        book: { slug: v.provenance.bookSlug, title: v.provenance.bookTitle, edition: v.provenance.edition },
        chapter: { number: live.chapter.number, title: live.chapter.title },
        pages: d.source.pages,
        guidelines: d.source.guidelines,
        reviewedBy: v.signOff!.reviewer,
        reviewedAt: v.signOff!.at.toISOString(),
      },
      warmup: d.warmup,
      blocks: d.blocks,
      questions: d.questions,
      cards: d.cards,
    };
  }

  /** Books that have at least one live topic. */
  async books(): Promise<BookList> {
    const all = await this.catalogue.books();
    return {
      books: all.filter((b) => b.liveTopics > 0).map((b) => ({ slug: b.slug, title: b.title, edition: b.edition, specialtyId: b.specialtyId, liveTopics: b.liveTopics })),
    };
  }

  /** A book's live topics by chapter (empty chapters left out), for the path planner. */
  async toc(slug: string): Promise<BookToc> {
    const t = await this.catalogue.toc(slug);
    if (!t) throw new AppError('NOT_FOUND', 'No such book.');
    return {
      book: { slug: t.book.slug, title: t.book.title, edition: t.book.edition, specialtyId: t.book.specialtyId },
      chapters: t.chapters
        .filter((c) => c.topics.length > 0)
        .map((c) => ({
          number: c.number,
          title: c.title,
          pages: { from: c.pageFrom, ...(c.pageTo !== null ? { to: c.pageTo } : {}) },
          topics: c.topics,
        })),
    };
  }
}
