import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { audit, bookParts, books, bookSections, chapters, topics, topicVersions } from '@skillrx/db/schema/content';
import type { TopicDocument, TopicDocumentV1 } from '@skillrx/contracts';
import { and, asc, count, desc, eq, gt, inArray, isNotNull, isNull, max, min, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { DB } from '../../../platform/database.module';
import type { BookRecord, ChapterRecord } from '../domain/model';
import { summaryOf, type VersionSummary } from '../domain/version-summary';
import { type Tx, writeAudit } from './audit.repository';
import type { AuditRecord, BookFields, BookParts, Catalogue, TocTopic } from './catalogue';
import type { Actor } from './topics';
import { LOCKS } from '../../../platform/locks';

/** One instance at a time stores the summaries of old versions. */
const FILL_LOCK = [LOCKS.contentCatalogueFill, 1] as const;

const bookCols = {
  id: books.id,
  slug: books.slug,
  title: books.title,
  edition: books.edition,
  shortLabel: books.shortLabel,
  specialtyId: books.specialtyId,
  pagesVerified: books.pagesVerified,
  updatedAt: books.updatedAt,
};
const chapterCols = {
  id: chapters.id,
  bookId: chapters.bookId,
  number: chapters.number,
  title: chapters.title,
  part: chapters.part,
  pageFrom: chapters.pageFrom,
  pageTo: chapters.pageTo,
  updatedAt: chapters.updatedAt,
};

@Injectable()
export class DrizzleCatalogue implements Catalogue {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async book(slug: string): Promise<BookRecord | null> {
    const [r] = await this.handle.db.select(bookCols).from(books).where(eq(books.slug, slug)).limit(1);
    return r ?? null;
  }

  async chapter(bookSlug: string, number: number): Promise<{ book: BookRecord; chapter: ChapterRecord } | null> {
    const [r] = await this.handle.db
      .select({ book: bookCols, chapter: chapterCols })
      .from(chapters)
      .innerJoin(books, eq(books.id, chapters.bookId))
      .where(and(eq(books.slug, bookSlug), eq(chapters.number, number)))
      .limit(1);
    return r ?? null;
  }

  async upsertBook(slug: string, { pagesVerified, ...rest }: BookFields, actor: Actor, now: Date) {
    return this.handle.db.transaction(async (tx) => {
      // Insert-or-nothing, then lock: two first PUTs on one slug make one book, and the later one updates it.
      const ins = await tx.insert(books).values({ slug, ...rest, pagesVerified: pagesVerified ?? true, createdAt: now, updatedAt: now }).onConflictDoNothing({ target: books.slug }).returning({ id: books.id });
      const created = ins.length > 0;
      const [cur] = await tx.select(bookCols).from(books).where(eq(books.slug, slug)).for('update').limit(1);
      // Left out, the book keeps what it says of its pages.
      const b = { ...rest, pagesVerified: pagesVerified ?? cur!.pagesVerified };
      const same = cur!.title === b.title && cur!.edition === b.edition && cur!.shortLabel === b.shortLabel && cur!.specialtyId === b.specialtyId && cur!.pagesVerified === b.pagesVerified;
      if (same && !created) return { book: cur!, changed: false };
      if (!created && b.pagesVerified !== cur!.pagesVerified) {
        const refused = b.pagesVerified ? await this.placeholders(tx, cur!.id) : await this.namesPages(tx, cur!.id);
        if (refused) return b.pagesVerified ? ('placeholders' as const) : ('names-pages' as const);
      }
      const [book] = same ? [cur!] : await tx.update(books).set({ ...b, updatedAt: now }).where(eq(books.id, cur!.id)).returning(bookCols);
      const before = created ? null : { title: cur!.title, edition: cur!.edition, shortLabel: cur!.shortLabel, specialtyId: cur!.specialtyId, pagesVerified: cur!.pagesVerified };
      await writeAudit(tx, actor, { action: created ? 'content.book.create' : 'content.book.update', target: `book:${slug}`, version: null, detail: { before, after: b } }, now);
      return { book: book!, changed: true };
    });
  }

  /** Two chapters of the book start on one page: its pages are still placeholders. */
  private async placeholders(tx: Tx, bookId: string): Promise<boolean> {
    const rows = await tx.select({ page: chapters.pageFrom }).from(chapters).where(eq(chapters.bookId, bookId)).groupBy(chapters.pageFrom).having(sql`count(*) > 1`).limit(1);
    return rows.length > 0;
  }

  /** A live note or a draft of the book names a page (what `pagesNamed` finds). */
  private async namesPages(tx: Tx, bookId: string): Promise<boolean> {
    const rows = await tx
      .select({ id: topicVersions.id })
      .from(topicVersions)
      .innerJoin(topics, eq(topics.id, topicVersions.topicId))
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .where(
        and(
          eq(chapters.bookId, bookId),
          or(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'draft')),
          sql`(jsonb_path_exists(${topicVersions.document}, '$.blocks[*].page') or jsonb_path_exists(${topicVersions.document}, '$.questions[*].explanation.references[*].page'))`,
        ),
      )
      .limit(1);
    return rows.length > 0;
  }

  async upsertChapter(bookSlug: string, number: number, { part, ...c }: { title: string; pageFrom: number; pageTo: number | null; part?: string | null }, actor: Actor, now: Date) {
    return this.handle.db.transaction(async (tx) => {
      // The book's lock is shared with other chapter saves and waits for a contents import (which takes it whole).
      const [book] = await tx.select({ id: books.id }).from(books).where(eq(books.slug, bookSlug)).for('share').limit(1);
      if (!book) return null;
      // A book whose contents were imported has parts: its chapters change with its contents file, all at once.
      const [imported] = await tx.select({ id: bookParts.id }).from(bookParts).where(eq(bookParts.bookId, book.id)).limit(1);
      if (imported) return 'imported' as const;
      const ins = await tx
        .insert(chapters)
        .values({ bookId: book.id, number, ...c, part: part ?? null, createdAt: now, updatedAt: now })
        .onConflictDoNothing({ target: [chapters.bookId, chapters.number] })
        .returning({ id: chapters.id });
      const created = ins.length > 0;
      const [cur] = await tx.select(chapterCols).from(chapters).where(and(eq(chapters.bookId, book.id), eq(chapters.number, number))).for('update').limit(1);
      // A part left out keeps the one the chapter has.
      const after = { ...c, part: part === undefined ? cur!.part : part };
      const same = cur!.title === after.title && cur!.pageFrom === after.pageFrom && cur!.pageTo === after.pageTo && cur!.part === after.part;
      if (same && !created) return { chapter: cur!, changed: false };
      const [chapter] = same ? [cur!] : await tx.update(chapters).set({ ...after, updatedAt: now }).where(eq(chapters.id, cur!.id)).returning(chapterCols);
      const before = created ? null : { title: cur!.title, pageFrom: cur!.pageFrom, pageTo: cur!.pageTo, part: cur!.part };
      await writeAudit(tx, actor, { action: created ? 'content.chapter.create' : 'content.chapter.update', target: `book:${bookSlug}/chapter:${number}`, version: null, detail: { before, after } }, now);
      return { chapter: chapter!, changed: true };
    });
  }

  async books(): Promise<Array<BookRecord & { liveTopics: number; createdAt: Date }>> {
    const live = this.handle.db
      .select({ bookId: chapters.bookId, n: count().as('n') })
      .from(topics)
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .where(isNotNull(topics.liveVersionId))
      .groupBy(chapters.bookId)
      .as('live');
    const rows = await this.handle.db
      .select({ ...bookCols, createdAt: books.createdAt, liveTopics: sql<number>`coalesce(${live.n}, 0)::int` })
      .from(books)
      .leftJoin(live, eq(live.bookId, books.id))
      .orderBy(asc(books.title));
    return rows;
  }

  async toc(bookSlug: string) {
    const book = await this.book(bookSlug);
    if (!book) return null;
    const chs = await this.handle.db
      .select({ ...chapterCols, partNumber: bookParts.number, sectionNumber: bookSections.number })
      .from(chapters)
      .leftJoin(bookParts, eq(bookParts.id, chapters.partId))
      .leftJoin(bookSections, eq(bookSections.id, chapters.sectionId))
      .where(eq(chapters.bookId, book.id))
      .orderBy(asc(chapters.number));
    // Each live note's summary (title, depth, sections, checks) is read from its own columns, never from the document.
    const rows = await this.handle.db
      .select({ id: topics.id, versionId: topicVersions.id, chapterId: topics.chapterId, slug: topics.slug, order: topics.sortOrder, version: topicVersions.version, meta: topicVersions.meta, outline: topicVersions.outline, checks: topicVersions.checks, reviewedBy: topicVersions.reviewerDisplay, reviewedAt: topicVersions.signedOffAt })
      .from(topics)
      .innerJoin(topicVersions, eq(topicVersions.id, topics.liveVersionId))
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .where(eq(chapters.bookId, book.id))
      .orderBy(asc(topics.sortOrder), asc(topics.slug));
    const derived = await this.summariesFor(rows.filter((r) => r.meta === null || r.outline === null || r.checks === null).map((r) => r.versionId));
    const summary = (r: (typeof rows)[number]): VersionSummary => derived.get(r.versionId) ?? { meta: r.meta as VersionSummary['meta'], outline: r.outline as string[], checks: r.checks! };
    // How long each note has been there to read: its first sign-off since it was last withdrawn, whatever was revised
    // since. (A withdrawn note was not there; publishing it again starts it afresh.)
    const w = alias(topicVersions, 'w');
    const wt = alias(topics, 'wt');
    const wc = alias(chapters, 'wc');
    const withdrawn = this.handle.db
      .select({ topicId: w.topicId, at: max(w.withdrawnAt).as('at') })
      .from(w)
      .innerJoin(wt, eq(wt.id, w.topicId))
      .innerJoin(wc, eq(wc.id, wt.chapterId))
      .where(and(eq(wc.bookId, book.id), isNotNull(w.withdrawnAt)))
      .groupBy(w.topicId)
      .as('withdrawn');
    const firsts = await this.handle.db
      .select({ topicId: topicVersions.topicId, at: min(topicVersions.signedOffAt) })
      .from(topicVersions)
      .innerJoin(topics, eq(topics.id, topicVersions.topicId))
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .leftJoin(withdrawn, eq(withdrawn.topicId, topicVersions.topicId))
      .where(and(eq(chapters.bookId, book.id), eq(topicVersions.status, 'published'), or(isNull(withdrawn.at), gt(topicVersions.signedOffAt, withdrawn.at))))
      .groupBy(topicVersions.topicId);
    const liveSince = new Map(firsts.map((f) => [f.topicId, f.at] as const));
    const byChapter = new Map<string, TocTopic[]>();
    for (const r of rows) {
      const s = summary(r);
      const list = byChapter.get(r.chapterId) ?? [];
      if (!list.length) byChapter.set(r.chapterId, list);
      list.push({ slug: r.slug, title: s.meta.title, order: r.order, highYield: s.meta.highYield, segments: s.meta.segments, version: r.version, sections: s.outline, checks: s.checks, reviewedBy: r.reviewedBy ?? '', reviewedAt: r.reviewedAt, liveSince: liveSince.get(r.id) ?? null, aliases: s.meta.aliases ?? [], alsoCovers: s.meta.alsoCovers ?? [] });
    }
    return { book, chapters: chs.map((c) => ({ ...c, topics: byChapter.get(c.id) ?? [] })) };
  }

  async coverage(bookSlug: string) {
    const book = await this.book(bookSlug);
    if (!book) return null;
    const chs = await this.handle.db.select({ number: chapters.number }).from(chapters).where(eq(chapters.bookId, book.id));
    // Versions written before the summary columns existed predate `alsoCovers`, so a null `meta` covers nothing.
    const rows = await this.handle.db
      .select({ slug: topics.slug, alsoCovers: sql<unknown>`${topicVersions.meta} -> 'alsoCovers'` })
      .from(topicVersions)
      .innerJoin(topics, eq(topics.id, topicVersions.topicId))
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .where(and(eq(chapters.bookId, book.id), or(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'draft'))));
    const covers = rows.flatMap((r) => (Array.isArray(r.alsoCovers) && r.alsoCovers.length ? [{ slug: r.slug, alsoCovers: r.alsoCovers.filter((n): n is number => typeof n === 'number') }] : []));
    return { chapters: chs.map((c) => c.number), covers };
  }

  async parts(bookId: string): Promise<BookParts> {
    const rows = await this.handle.db
      .select({ number: bookParts.number, title: bookParts.title, section: bookSections.number, sectionTitle: bookSections.title })
      .from(bookParts)
      .leftJoin(bookSections, eq(bookSections.partId, bookParts.id))
      .where(eq(bookParts.bookId, bookId))
      .orderBy(asc(bookParts.number), asc(bookSections.number));
    const parts: BookParts = [];
    for (const r of rows) {
      const part = parts[parts.length - 1]?.number === r.number ? parts[parts.length - 1]! : parts[parts.push({ number: r.number, title: r.title, sections: [] }) - 1]!;
      if (r.section !== null && r.sectionTitle !== null) part.sections.push({ number: r.section, title: r.sectionTitle });
    }
    return parts;
  }

  /**
   * The summaries of versions written before the summary columns existed, derived from their documents by the one
   * function that defines them. Nothing is written here: {@link fillSummaries} stores them, and until it has, a read
   * answers this way.
   */
  private async summariesFor(versionIds: string[]): Promise<Map<string, VersionSummary>> {
    if (!versionIds.length) return new Map();
    const docs = await this.handle.db.select({ id: topicVersions.id, document: topicVersions.document }).from(topicVersions).where(inArray(topicVersions.id, versionIds));
    return new Map(docs.map((d) => [d.id, summaryOf(d.document as TopicDocument | TopicDocumentV1)] as const));
  }

  async fillSummaries(limit: number): Promise<number | null> {
    return this.handle.db.transaction(async (tx) => {
      const [row] = (await tx.execute(sql`select pg_try_advisory_xact_lock(${FILL_LOCK[0]}, ${FILL_LOCK[1]}) as got`)) as unknown as [{ got: boolean }];
      if (!row?.got) return null;
      const todo = await tx
        .select({ id: topicVersions.id, document: topicVersions.document })
        .from(topicVersions)
        .where(or(isNull(topicVersions.meta), isNull(topicVersions.outline), isNull(topicVersions.checks)))
        .orderBy(asc(topicVersions.createdAt), asc(topicVersions.id))
        .limit(limit);
      // `updated_at` is left alone: the version itself did not change.
      for (const v of todo) await tx.update(topicVersions).set(summaryOf(v.document as TopicDocument | TopicDocumentV1)).where(eq(topicVersions.id, v.id));
      return todo.length;
    });
  }

  async audit(limit: number): Promise<AuditRecord[]> {
    const rows = await this.handle.db.select().from(audit).orderBy(desc(audit.at), desc(audit.id)).limit(limit);
    return rows.map((r) => ({ at: r.at, actorId: r.actorId, action: r.action, target: r.target, version: r.version, detail: r.detail as Record<string, unknown>, traceId: r.traceId }));
  }
}
