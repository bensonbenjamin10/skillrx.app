import { Inject, Injectable } from '@nestjs/common';
import type { BookList, BookMap, BookToc, TopicRead } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import { TOPICS, type Topics } from '../repository/topics';
import { ConceptsService } from './concepts.service';

/** Learners: the live, signed-off note of a topic, and the books' tables of contents. Never a draft. */
@Injectable()
export class ReaderService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
    @Inject(ConceptsService) private readonly concepts: ConceptsService,
  ) {}

  async topic(slug: string): Promise<TopicRead> {
    const live = await this.topics.live(slug);
    // Never published, withdrawn and unknown look the same to a learner.
    if (!live || !live.version.signOff) throw new AppError('NOT_FOUND', 'This topic is not available.');
    const { document: d, version: v } = live;
    const p = v.provenance;
    // One source for the trust line: the version's provenance, captured at import (book, edition, chapter, pages).
    return {
      topic: { slug: live.slug, title: d.topic.title, highYield: d.topic.highYield, segments: d.topic.segments },
      version: { number: v.version, publishedAt: v.signOff!.at.toISOString() },
      trust: {
        book: { slug: p.bookSlug, title: p.bookTitle, edition: p.edition, shortLabel: p.bookShortLabel },
        chapter: { number: p.chapterNumber, title: p.chapterTitle },
        pages: live.pagesVerified ? { from: p.pageFrom, ...(p.pageTo !== null ? { to: p.pageTo } : {}) } : null,
        guidelines: d.source.guidelines,
        reviewedBy: v.signOff!.reviewer,
        reviewedAt: v.signOff!.at.toISOString(),
      },
      warmup: d.warmup,
      blocks: d.blocks,
      questions: d.questions,
      cards: d.cards,
      concepts: await this.concepts.peeks(d, live.slug),
    };
  }

  /** Books that have at least one live topic. */
  async books(): Promise<BookList> {
    const all = await this.catalogue.books();
    return {
      books: all
        .filter((b) => b.liveTopics > 0)
        .map((b) => ({ slug: b.slug, title: b.title, edition: b.edition, shortLabel: b.shortLabel, specialtyId: b.specialtyId, pagesVerified: b.pagesVerified, liveTopics: b.liveTopics })),
    };
  }

  /** The slugs of a specialty's books with live topics, in the order they were added: publishing notes never reorders them. */
  async booksOf(specialtyId: string): Promise<string[]> {
    const mine = (await this.catalogue.books()).filter((b) => b.liveTopics > 0 && b.specialtyId === specialtyId);
    return mine.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.slug.localeCompare(b.slug)).map((b) => b.slug);
  }

  /** A book's live topics by chapter (empty chapters left out), for the path planner. */
  async toc(slug: string): Promise<BookToc> {
    const t = await this.catalogue.toc(slug);
    if (!t) throw new AppError('NOT_FOUND', 'No such book.');
    return {
      book: { slug: t.book.slug, title: t.book.title, edition: t.book.edition, shortLabel: t.book.shortLabel, specialtyId: t.book.specialtyId },
      chapters: t.chapters
        .filter((c) => c.topics.length > 0)
        .map((c) => ({
          number: c.number,
          title: c.title,
          part: c.part,
          pages: t.book.pagesVerified ? { from: c.pageFrom, ...(c.pageTo !== null ? { to: c.pageTo } : {}) } : null,
          topics: c.topics.map(({ aliases: _aliases, alsoCovers: _alsoCovers, ...t }) => ({ ...t, reviewedAt: t.reviewedAt?.toISOString() ?? null, liveSince: t.liveSince?.toISOString() ?? null })),
        })),
    };
  }

  /**
   * The whole book for the Library at full-book scale (R1-95): its parts and sections, every chapter with or without
   * a live note, and the live notes with their other names. One query more than `toc` (the parts and sections).
   *
   * A chapter saved without a last page (the admin's route allows it) ends where the next one begins, the rule a
   * contents file is read by; only the book's last chapter stays open-ended. So "null: the last chapter" holds for
   * every book, imported or typed in by hand. A book whose pages are not checked answers no pages at all.
   */
  async map(slug: string): Promise<BookMap> {
    const t = await this.catalogue.toc(slug);
    if (!t) throw new AppError('NOT_FOUND', 'No such book.');
    return {
      book: { slug: t.book.slug, title: t.book.title, edition: t.book.edition, shortLabel: t.book.shortLabel, specialtyId: t.book.specialtyId },
      parts: await this.catalogue.parts(t.book.id),
      chapters: t.chapters.map((c, at) => ({
        number: c.number,
        title: c.title,
        part: c.part,
        partNumber: c.partNumber,
        sectionNumber: c.sectionNumber,
        pages: t.book.pagesVerified ? { from: c.pageFrom, to: lastPage(c, t.chapters[at + 1]) } : null,
        topics: c.topics.map((t) => ({ ...t, reviewedAt: t.reviewedAt?.toISOString() ?? null, liveSince: t.liveSince?.toISOString() ?? null })),
      })),
    };
  }
}

/** A chapter's last page: as stored; else the page before the next chapter starts (never before its own first); null for the last chapter. */
export const lastPage = (c: { pageFrom: number; pageTo: number | null }, next: { pageFrom: number } | undefined): number | null => c.pageTo ?? (next ? Math.max(c.pageFrom, next.pageFrom - 1) : null);
