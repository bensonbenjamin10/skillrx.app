import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { audit, bookParts, books, bookSections, chapters, topics, topicVersions } from '@skillrx/db/schema/content';
import { and, asc, desc, eq, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredChapter, StoredContents, StoredNote } from '../domain/contents-import';
import { type Tx, writeAudit } from './audit.repository';
import { type BookContentsStore, CONTENTS_IMPORT_ACTION, type ImportDecision } from './contents';
import type { Actor } from './topics';

type Q = DbHandle['db'] | Tx;
const sectionKey = (part: number, number: number): string => `${part}.${number}`;
/** Chapters are inserted in batches, well under the driver's limit on a statement's values. */
const BATCH = 200;
/** A version's `topic.alsoCovers` as stored in its summary; none for a version with no summary, which predates it. */
const numbers = (v: unknown): number[] => (Array.isArray(v) ? v.filter((n): n is number => typeof n === 'number') : []);

@Injectable()
export class DrizzleBookContents implements BookContentsStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private async contentsOf(q: Q, bookId: string): Promise<{ stored: StoredContents; notes: StoredNote[] }> {
    const parts = await q.select({ id: bookParts.id, number: bookParts.number, title: bookParts.title }).from(bookParts).where(eq(bookParts.bookId, bookId)).orderBy(asc(bookParts.number));
    const sections = await q
      .select({ id: bookSections.id, part: bookParts.number, number: bookSections.number, title: bookSections.title })
      .from(bookSections)
      .innerJoin(bookParts, eq(bookParts.id, bookSections.partId))
      .where(eq(bookParts.bookId, bookId))
      .orderBy(asc(bookParts.number), asc(bookSections.number));
    const rows = await q
      .select({ number: chapters.number, title: chapters.title, part: chapters.part, partNumber: bookParts.number, section: bookSections.number, pageFrom: chapters.pageFrom, pageTo: chapters.pageTo })
      .from(chapters)
      .leftJoin(bookParts, eq(bookParts.id, chapters.partId))
      .leftJoin(bookSections, eq(bookSections.id, chapters.sectionId))
      .where(eq(chapters.bookId, bookId))
      .orderBy(asc(chapters.number));
    // The live version and the draft of every topic in the book, with the chapter, its title and the pages each was
    // written under (a draft of a live topic may name another chapter: it moves there when it is signed off).
    const versions = await q
      .select({
        slug: topics.slug,
        chapter: topicVersions.sourceChapterNumber,
        versionId: topicVersions.id,
        liveVersionId: topics.liveVersionId,
        chapterTitle: topicVersions.sourceChapterTitle,
        pageFrom: topicVersions.sourcePageFrom,
        pageTo: topicVersions.sourcePageTo,
        alsoCovers: sql<unknown>`${topicVersions.meta} -> 'alsoCovers'`,
      })
      .from(topicVersions)
      .innerJoin(topics, eq(topics.id, topicVersions.topicId))
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .where(and(eq(chapters.bookId, bookId), or(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'draft'))))
      .orderBy(asc(chapters.number), asc(topics.slug));
    return {
      stored: {
        parts: parts.map((p) => ({ number: p.number, title: p.title })),
        sections: sections.map((s) => ({ part: s.part, number: s.number, title: s.title })),
        chapters: rows satisfies StoredChapter[],
      },
      notes: versions.map((v) => ({ slug: v.slug, chapter: v.chapter, kind: v.versionId === v.liveVersionId ? 'live' : 'draft', chapterTitle: v.chapterTitle, pageFrom: v.pageFrom, pageTo: v.pageTo, alsoCovers: numbers(v.alsoCovers) })),
    };
  }

  async read(bookSlug: string) {
    const [book] = await this.handle.db.select({ id: books.id, pagesVerified: books.pagesVerified }).from(books).where(eq(books.slug, bookSlug)).limit(1);
    return book ? { ...(await this.contentsOf(this.handle.db, book.id)), pagesVerified: book.pagesVerified } : null;
  }

  async lastImport(bookSlug: string) {
    const [row] = await this.handle.db
      .select({ at: audit.at, detail: audit.detail })
      .from(audit)
      .where(and(eq(audit.target, `book:${bookSlug}`), eq(audit.action, CONTENTS_IMPORT_ACTION)))
      .orderBy(desc(audit.at), desc(audit.id))
      .limit(1);
    const hash = (row?.detail as { hash?: unknown } | undefined)?.hash;
    return row && typeof hash === 'string' ? { hash, at: row.at } : null;
  }

  async import(bookSlug: string, decide: (stored: StoredContents, notes: StoredNote[]) => ImportDecision, actor: Actor, now: Date) {
    return this.handle.db.transaction(async (tx) => {
      // The lock: two imports of one book run one after the other, and a chapter saved on its own waits too.
      const [book] = await tx.select({ id: books.id }).from(books).where(eq(books.slug, bookSlug)).for('update').limit(1);
      if (!book) return 'no-book' as const;
      const { stored, notes } = await this.contentsOf(tx, book.id);
      const decision = decide(stored, notes);
      if (!decision) return 'stale' as const;
      const { plan, detail } = decision;
      const writes = plan.parts.add.length + plan.parts.rename.length + plan.sections.add.length + plan.sections.rename.length + plan.chapters.add.length + plan.chapters.change.length;
      if (writes === 0) return { changed: false, counts: plan.counts };

      if (plan.parts.add.length) await tx.insert(bookParts).values(plan.parts.add.map((p) => ({ bookId: book.id, number: p.number, title: p.title, createdAt: now, updatedAt: now })));
      for (const p of plan.parts.rename) await tx.update(bookParts).set({ title: p.title, updatedAt: now }).where(and(eq(bookParts.bookId, book.id), eq(bookParts.number, p.number)));
      const partRows = await tx.select({ id: bookParts.id, number: bookParts.number }).from(bookParts).where(eq(bookParts.bookId, book.id));
      const partId = new Map(partRows.map((p) => [p.number, p.id]));

      if (plan.sections.add.length)
        await tx.insert(bookSections).values(plan.sections.add.map((s) => ({ partId: partId.get(s.part)!, number: s.number, title: s.title, createdAt: now, updatedAt: now })));
      for (const s of plan.sections.rename)
        await tx.update(bookSections).set({ title: s.title, updatedAt: now }).where(and(eq(bookSections.partId, partId.get(s.part)!), eq(bookSections.number, s.number)));
      const sectionRows = await tx
        .select({ id: bookSections.id, part: bookParts.number, number: bookSections.number })
        .from(bookSections)
        .innerJoin(bookParts, eq(bookParts.id, bookSections.partId))
        .where(eq(bookParts.bookId, book.id));
      const sectionId = new Map(sectionRows.map((s) => [sectionKey(s.part, s.number), s.id]));

      const place = (c: StoredChapter) => ({
        title: c.title,
        part: c.part,
        partId: c.partNumber === null ? null : partId.get(c.partNumber)!,
        sectionId: c.partNumber === null || c.section === null ? null : sectionId.get(sectionKey(c.partNumber, c.section))!,
        pageFrom: c.pageFrom,
        pageTo: c.pageTo,
      });
      for (let i = 0; i < plan.chapters.add.length; i += BATCH)
        await tx.insert(chapters).values(plan.chapters.add.slice(i, i + BATCH).map((c) => ({ bookId: book.id, number: c.number, ...place(c), createdAt: now, updatedAt: now })));
      for (const { after } of plan.chapters.change)
        await tx.update(chapters).set({ ...place(after), updatedAt: now }).where(and(eq(chapters.bookId, book.id), eq(chapters.number, after.number)));

      await writeAudit(tx, actor, { action: CONTENTS_IMPORT_ACTION, target: `book:${bookSlug}`, version: null, detail }, now);
      return { changed: true, counts: plan.counts };
    });
  }
}
