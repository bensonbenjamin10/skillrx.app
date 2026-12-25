import { Inject, Injectable } from '@nestjs/common';
import type { UpsertBookBody, UpsertChapterBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import type { Actor } from '../repository/topics';

/** Admin: the books and chapters topics hang off. PUT semantics: create or update, and the same body again changes nothing. */
@Injectable()
export class BooksService {
  constructor(
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
    @Inject(CatalogueService) private readonly curriculum: CatalogueService,
  ) {}

  async upsertBook(slug: string, body: UpsertBookBody, actor: Actor, now = new Date()) {
    if (!this.curriculum.specialty(body.specialtyId))
      throw new AppError('VALIDATION_FAILED', `specialtyId: unknown specialty "${body.specialtyId}"`, [{ path: 'specialtyId', message: 'not a specialty in the curriculum catalogue' }]);
    const r = await this.catalogue.upsertBook(slug, body, actor, now);
    if (r === 'placeholders') throw new AppError('CONFLICT', `The pages of "${slug}" are still placeholders: two of its chapters start on one page. Save its chapters with the print's pages first.`);
    if (r === 'names-pages') throw new AppError('CONFLICT', `A live note or a draft of "${slug}" names a page. Replace those notes without pages first.`);
    const { book } = r;
    return { slug: book.slug, title: book.title, edition: book.edition, shortLabel: book.shortLabel, specialtyId: book.specialtyId, pagesVerified: book.pagesVerified, updatedAt: book.updatedAt.toISOString() };
  }

  async upsertChapter(bookSlug: string, number: number, body: UpsertChapterBody, actor: Actor, now = new Date()) {
    const r = await this.catalogue.upsertChapter(bookSlug, number, { title: body.title, pageFrom: body.pages.from, pageTo: body.pages.to ?? null, ...(body.part !== undefined ? { part: body.part } : {}) }, actor, now);
    if (!r) throw new AppError('NOT_FOUND', `No book "${bookSlug}". PUT it first.`);
    if (r === 'imported') throw new AppError('CONFLICT', `The chapters of "${bookSlug}" come from its contents file. Change the file and import the book’s contents again.`);
    const c = r.chapter;
    return { book: bookSlug, number: c.number, title: c.title, part: c.part, pages: { from: c.pageFrom, ...(c.pageTo !== null ? { to: c.pageTo } : {}) }, updatedAt: c.updatedAt.toISOString() };
  }
}
