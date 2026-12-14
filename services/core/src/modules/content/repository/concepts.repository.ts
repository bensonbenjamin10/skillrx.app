import { Inject, Injectable } from '@nestjs/common';
import { type Span, type TopicDocument, type TopicDocumentV1, upgradeStored } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { books, chapters, conceptHomes, conceptLinks, conceptQuestions, topics, topicVersions } from '@skillrx/db/schema/content';
import { and, asc, countDistinct, eq, inArray, isNotNull, ne, notInArray, type SQL, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { conceptRows, ConceptTaken } from '../domain/concepts';
import type { Tx } from './audit.repository';
import type { Concepts, LinkRow, LiveHome, Reader, RowCount } from './concepts';

type Q = DbHandle['db'] | Tx;
/** From the version's stored summary when it has one (a few bytes), not the whole document. */
const title = sql<string>`coalesce(${topicVersions.meta}->>'title', ${topicVersions.document}->'topic'->>'title')`;

/** Live homes of `slugs` (or of the concepts `which` selects): every read joins the topic's live version, so a row can never outlive its note. */
const homesOf = (q: Q, slugs: string[] | SQL) =>
  q
    .select({ slug: conceptHomes.slug, topic: topics.slug, title, specialtyId: books.specialtyId, blockId: conceptHomes.blockId, section: conceptHomes.section, name: conceptHomes.name, definition: conceptHomes.definition })
    .from(conceptHomes)
    .innerJoin(topics, and(eq(topics.id, conceptHomes.topicId), eq(topics.liveVersionId, conceptHomes.versionId)))
    .innerJoin(topicVersions, eq(topicVersions.id, conceptHomes.versionId))
    .innerJoin(books, eq(books.id, conceptHomes.bookId))
    .where(Array.isArray(slugs) ? inArray(conceptHomes.slug, slugs) : sql`${conceptHomes.slug} in ${slugs}`);

/**
 * Makes the version's concept rows the topic's, inside the publish transaction (ADR-0025): what it teaches, where it
 * links concepts, which questions name one. A concept another live note already teaches is not taken over: the whole
 * sign-off is refused (`ConceptTaken`), and two sign-offs at once cannot both win, because the slug is the key.
 */
export async function writeConcepts(tx: Tx, topicId: string, versionId: string, chapterId: string, doc: TopicDocument): Promise<void> {
  const [ch] = await tx.select({ bookId: chapters.bookId }).from(chapters).where(eq(chapters.id, chapterId)).limit(1);
  if (!ch) throw new Error('content: writing the concepts of a topic whose chapter does not exist');
  const bookId = ch.bookId;
  const rows = conceptRows(doc);
  // Every sign-off takes the slugs' keys in one order, so two of them never wait on each other in a circle.
  rows.homes.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  const declared = rows.homes.map((h) => h.slug);
  await tx.delete(conceptLinks).where(eq(conceptLinks.topicId, topicId));
  await tx.delete(conceptQuestions).where(eq(conceptQuestions.topicId, topicId));
  await tx.delete(conceptHomes).where(declared.length ? and(eq(conceptHomes.topicId, topicId), notInArray(conceptHomes.slug, declared)) : eq(conceptHomes.topicId, topicId));
  if (rows.homes.length) {
    const won = await tx
      .insert(conceptHomes)
      .values(rows.homes.map((h) => ({ ...h, topicId, versionId, bookId })))
      .onConflictDoUpdate({
        target: conceptHomes.slug,
        set: { versionId, bookId, blockId: sql`excluded.block_id`, section: sql`excluded.section`, name: sql`excluded.name`, definition: sql`excluded.definition` },
        // Only this topic's own row is updated; another's is left, and so not returned.
        setWhere: eq(conceptHomes.topicId, topicId),
      })
      .returning({ slug: conceptHomes.slug });
    const lost = declared.filter((s) => !won.some((w) => w.slug === s));
    if (lost.length) throw new ConceptTaken((await homesOf(tx, lost)).map(({ slug, topic, title: t }) => ({ slug, topic, title: t })));
  }
  for (let i = 0; i < rows.links.length; i += 500)
    await tx.insert(conceptLinks).values(rows.links.slice(i, i + 500).map((l) => ({ ...l, topicId, versionId, bookId, topicSegments: doc.topic.segments.map((s) => s.segment) })));
  if (rows.questions.length) await tx.insert(conceptQuestions).values(rows.questions.map((q) => ({ ...q, topicId, versionId })));
}

/** A withdrawn note teaches and links nothing: its rows go in the withdraw's transaction. */
export async function dropConcepts(tx: Tx, topicId: string): Promise<void> {
  await tx.delete(conceptLinks).where(eq(conceptLinks.topicId, topicId));
  await tx.delete(conceptQuestions).where(eq(conceptQuestions.topicId, topicId));
  await tx.delete(conceptHomes).where(eq(conceptHomes.topicId, topicId));
}

/**
 * Live links she sees, in book order: in her book (or in the note `from`, whatever its book), and at her depth by the
 * reader's rule as Search has it: a block that names segments is for those, and for a doctor whose segment its note
 * does not serve (she is shown every block).
 */
const linkRows = (q: Q, where: SQL, { specialtyId, segment }: Reader, from?: string) =>
  q
    .select({
      slug: conceptLinks.slug,
      topic: topics.slug,
      title,
      specialtyId: books.specialtyId,
      sectionId: conceptLinks.sectionId,
      section: conceptLinks.section,
      blockId: conceptLinks.blockId,
      part: conceptLinks.part,
      line: conceptLinks.line,
    })
    .from(conceptLinks)
    .innerJoin(topics, and(eq(topics.id, conceptLinks.topicId), eq(topics.liveVersionId, conceptLinks.versionId)))
    .innerJoin(topicVersions, eq(topicVersions.id, conceptLinks.versionId))
    .innerJoin(chapters, eq(chapters.id, topics.chapterId))
    .innerJoin(books, eq(books.id, conceptLinks.bookId))
    .where(
      and(
        where,
        from ? sql`(${books.specialtyId} = ${specialtyId} or ${topics.slug} = ${from})` : eq(books.specialtyId, specialtyId),
        segment ? sql`(${conceptLinks.segments} is null or ${segment} = any(${conceptLinks.segments}) or ${segment} <> all(${conceptLinks.topicSegments}))` : undefined,
      ),
    )
    .orderBy(asc(books.slug), asc(chapters.number), asc(topics.sortOrder), asc(topics.slug), asc(conceptLinks.seq));

@Injectable()
export class DrizzleConcepts implements Concepts {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async homes(slugs: string[]): Promise<LiveHome[]> {
    if (!slugs.length) return [];
    return (await homesOf(this.handle.db, slugs)).map((r) => ({ ...r, definition: r.definition as Span[] }));
  }

  async ofTopic(topic: string): Promise<LiveHome[]> {
    // The slugs the topic's live version links or declares, as one subquery of the homes' read.
    const mine = sql`(select l.slug from ${conceptLinks} l join ${topics} t on t.id = l.topic_id and t.live_version_id = l.version_id where t.slug = ${topic}
      union select h.slug from ${conceptHomes} h join ${topics} t on t.id = h.topic_id and t.live_version_id = h.version_id where t.slug = ${topic})`;
    const rows = await homesOf(this.handle.db, mine).orderBy(conceptHomes.slug);
    return rows.map((r) => ({ ...r, definition: r.definition as Span[] }));
  }

  async questions(slugs: string[]): Promise<Array<{ slug: string; topic: string; questionId: string; correct: string | null }>> {
    if (!slugs.length) return [];
    return this.handle.db
      .select({ slug: conceptQuestions.slug, topic: topics.slug, questionId: conceptQuestions.questionId, correct: conceptQuestions.correct })
      .from(conceptQuestions)
      .innerJoin(topics, and(eq(topics.id, conceptQuestions.topicId), eq(topics.liveVersionId, conceptQuestions.versionId)))
      .where(inArray(conceptQuestions.slug, slugs));
  }

  linksTo(slug: string, reader: Reader, from?: string): Promise<LinkRow[]> {
    return linkRows(this.handle.db, eq(conceptLinks.slug, slug), reader, from);
  }

  linksHomedAt(topic: string, reader: Reader): Promise<LinkRow[]> {
    // The concepts the live note teaches, by its own live rows; links in the note itself are not backlinks.
    const taught = sql`(select h.slug from ${conceptHomes} h join ${topics} ht on ht.id = h.topic_id and ht.live_version_id = h.version_id where ht.slug = ${topic})`;
    return linkRows(this.handle.db, and(sql`${conceptLinks.slug} in ${taught}`, ne(topics.slug, topic))!, reader);
  }

  rebuild(topic: string): Promise<{ homes: number; links: number; questions: number } | null> {
    return this.handle.db.transaction(async (tx) => {
      // The topic's lock, as a sign-off takes it: a sign-off racing the rebuild waits, and whoever is second writes last.
      const [t] = await tx.select({ id: topics.id, liveVersionId: topics.liveVersionId, chapterId: topics.chapterId }).from(topics).where(eq(topics.slug, topic)).for('update');
      if (!t?.liveVersionId) return null;
      const [v] = await tx.select({ d: topicVersions.document }).from(topicVersions).where(eq(topicVersions.id, t.liveVersionId)).limit(1);
      if (!v) return null;
      const doc = upgradeStored(v.d as TopicDocument | TopicDocumentV1);
      await writeConcepts(tx, t.id, t.liveVersionId, t.chapterId, doc);
      const rows = conceptRows(doc);
      return { homes: rows.homes.length, links: rows.links.length, questions: rows.questions.length };
    });
  }

  async liveTopics(): Promise<string[]> {
    const rows = await this.handle.db.select({ slug: topics.slug }).from(topics).where(isNotNull(topics.liveVersionId)).orderBy(asc(topics.slug));
    return rows.map((r) => r.slug);
  }

  async rowCounts(topic?: string): Promise<RowCount[] | null> {
    // Counted per note from its live rows; `declared` from the signed document (concepts arrived with document v2, so no upgrade is needed).
    const live = (t: SQL) => sql`${t}.topic_id = ${topics.id} and ${t}.version_id = ${topics.liveVersionId}`;
    const rows = await this.handle.db
      .select({
        topic: topics.slug,
        declared: sql<number>`case when jsonb_typeof(${topicVersions.document}->'concepts') = 'array' then jsonb_array_length(${topicVersions.document}->'concepts') else 0 end`.mapWith(Number),
        homes: sql<number>`(select count(*) from ${conceptHomes} h where ${live(sql`h`)})`.mapWith(Number),
        links: sql<number>`(select count(*) from ${conceptLinks} l where ${live(sql`l`)})`.mapWith(Number),
        questions: sql<number>`(select count(*) from ${conceptQuestions} q where ${live(sql`q`)})`.mapWith(Number),
      })
      .from(topics)
      .innerJoin(topicVersions, eq(topicVersions.id, topics.liveVersionId))
      .where(topic ? eq(topics.slug, topic) : undefined)
      .orderBy(asc(topics.slug));
    return topic && !rows.length ? null : rows;
  }

  async declaredBy(topic: string): Promise<string[]> {
    const rows = await this.handle.db
      .select({ slug: conceptHomes.slug })
      .from(conceptHomes)
      .innerJoin(topics, and(eq(topics.id, conceptHomes.topicId), eq(topics.liveVersionId, conceptHomes.versionId)))
      .where(eq(topics.slug, topic));
    return rows.map((r) => r.slug).sort();
  }

  async linkedBy(slugs: string[], except: string): Promise<Map<string, number>> {
    if (!slugs.length) return new Map();
    const rows = await this.handle.db
      .select({ slug: conceptLinks.slug, notes: countDistinct(conceptLinks.topicId) })
      .from(conceptLinks)
      .innerJoin(topics, and(eq(topics.id, conceptLinks.topicId), eq(topics.liveVersionId, conceptLinks.versionId)))
      .where(and(inArray(conceptLinks.slug, slugs), ne(topics.slug, except)))
      .groupBy(conceptLinks.slug);
    return new Map(rows.map((r) => [r.slug, Number(r.notes)]));
  }
}
