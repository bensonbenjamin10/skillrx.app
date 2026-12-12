import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type TopicDocument, type TopicDocumentV1, upgradeStored } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { chapters, searchPassages, topics, topicVersions } from '@skillrx/db/schema/content';
import { and, asc, eq, inArray, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { passagesOf } from '../domain/passages';
import type { Tx } from './audit.repository';
import { EMBED_FAILURES_MAX, type IndexStatus, type SearchIndex, type Unembedded, type UnindexedVersion } from './search-index';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/**
 * Makes `versionId` the topic's indexed version, inside the caller's transaction (publish, or the backfill under the
 * topic's lock): writes its passages, copies each vector from the topic's previous rows with the same embedded text
 * and model (an unchanged block never leaves meaning search), then deletes the previous rows.
 */
export async function indexLiveVersion(tx: Tx, topicId: string, versionId: string, chapterId: string, doc: TopicDocument, now: Date): Promise<void> {
  const [ch] = await tx.select({ bookId: chapters.bookId }).from(chapters).where(eq(chapters.id, chapterId)).limit(1);
  if (!ch) throw new Error('content: indexing a topic whose chapter does not exist');
  const rows = passagesOf(doc).map((p) => ({
    topicId,
    versionId,
    bookId: ch.bookId,
    kind: p.kind,
    anchorId: p.anchorId,
    part: p.part,
    seq: p.seq,
    blockType: p.blockType,
    title: doc.topic.title,
    section: p.section,
    text: p.text,
    pageFrom: p.pageFrom,
    pageTo: p.pageTo,
    segments: p.segments,
    textHash: sha256(p.embedText),
    createdAt: now,
  }));
  for (let i = 0; i < rows.length; i += 500) await tx.insert(searchPassages).values(rows.slice(i, i + 500)).onConflictDoNothing();
  await tx.execute(sql`
    update content.search_passages n
       set embedding = o.embedding, embed_model = o.embed_model, embedded_at = o.embedded_at
      from content.search_passages o
     where n.version_id = ${versionId} and n.embedding is null
       and o.topic_id = ${topicId} and o.version_id <> ${versionId}
       and o.text_hash = n.text_hash and o.embedding is not null`);
  await tx.delete(searchPassages).where(and(eq(searchPassages.topicId, topicId), ne(searchPassages.versionId, versionId)));
}

/** A withdrawn topic leaves the index in the withdraw's transaction (reads also join the live version). */
export async function unindexTopic(tx: Tx, topicId: string): Promise<void> {
  await tx.delete(searchPassages).where(eq(searchPassages.topicId, topicId));
}

/** Rows of a version that is still its topic's live one. */
const live = sql`exists (select 1 from content.topics lt where lt.id = ${searchPassages.topicId} and lt.live_version_id = ${searchPassages.versionId})`;

@Injectable()
export class DrizzleSearchIndex implements SearchIndex {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async unembedded(model: string, limit: number): Promise<Unembedded[]> {
    const rows = await this.handle.db
      .select({ id: searchPassages.id, title: searchPassages.title, section: searchPassages.section, text: searchPassages.text })
      .from(searchPassages)
      .where(and(live, or(isNull(searchPassages.embedding), ne(searchPassages.embedModel, model)), lt(searchPassages.embedFailures, EMBED_FAILURES_MAX)))
      .orderBy(asc(searchPassages.createdAt), asc(searchPassages.id))
      .limit(limit);
    return rows.map((r) => ({ id: r.id, embedText: `${[r.title, r.section].filter(Boolean).join(' — ')}\n${r.text}` }));
  }

  async saveEmbeddings(rows: ReadonlyArray<{ id: string; vector: number[] }>, model: string, now: Date): Promise<number> {
    let saved = 0;
    await this.handle.db.transaction(async (tx) => {
      for (const r of rows) {
        const done = await tx
          .update(searchPassages)
          .set({ embedding: r.vector, embedModel: model, embeddedAt: now, embedFailures: 0 })
          .where(and(eq(searchPassages.id, r.id), or(isNull(searchPassages.embedding), ne(searchPassages.embedModel, model))))
          .returning({ id: searchPassages.id });
        saved += done.length;
      }
    });
    return saved;
  }

  async markFailed(ids: readonly string[]): Promise<void> {
    if (!ids.length) return;
    await this.handle.db
      .update(searchPassages)
      .set({ embedFailures: sql`least(${searchPassages.embedFailures} + 1, 32000)` })
      .where(inArray(searchPassages.id, [...ids]));
  }

  async unindexed(limit: number): Promise<UnindexedVersion[]> {
    const rows = await this.handle.db
      .select({ slug: topics.slug, versionId: topics.liveVersionId })
      .from(topics)
      .where(
        and(
          sql`${topics.liveVersionId} is not null`,
          sql`not exists (select 1 from content.search_passages p where p.version_id = ${topics.liveVersionId})`,
        ),
      )
      .orderBy(asc(topics.slug))
      .limit(limit);
    return rows.map((r) => ({ slug: r.slug, versionId: r.versionId! }));
  }

  backfill(slug: string, versionId: string): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      // The topic's lock, as a publish takes it: a publish racing the backfill waits, and whoever is second sees it done.
      const [t] = await tx
        .select({ id: topics.id, liveVersionId: topics.liveVersionId, chapterId: topics.chapterId })
        .from(topics)
        .where(eq(topics.slug, slug))
        .for('update');
      if (!t || t.liveVersionId !== versionId) return false;
      const [has] = await tx.select({ id: searchPassages.id }).from(searchPassages).where(eq(searchPassages.versionId, versionId)).limit(1);
      if (has) return false;
      const [v] = await tx.select({ d: topicVersions.document }).from(topicVersions).where(eq(topicVersions.id, versionId)).limit(1);
      if (!v) return false;
      await indexLiveVersion(tx, t.id, versionId, t.chapterId, upgradeStored(v.d as TopicDocument | TopicDocumentV1), new Date());
      return true;
    });
  }

  async reset(slug: string | null): Promise<number> {
    const where = slug ? sql`${searchPassages.topicId} = (select id from content.topics where slug = ${slug})` : sql`true`;
    const rows = await this.handle.db
      .update(searchPassages)
      .set({ embedding: null, embedModel: null, embeddedAt: null, embedFailures: 0 })
      .where(where)
      .returning({ id: searchPassages.id });
    return rows.length;
  }

  async status(model: string): Promise<IndexStatus> {
    const [r] = (await this.handle.db.execute(sql`
      select
        (select count(*) from content.topics where live_version_id is not null)::int as "liveTopics",
        count(distinct p.topic_id)::int as "indexedTopics",
        count(p.id)::int as passages,
        count(p.id) filter (where p.embed_model = ${model})::int as embedded,
        count(p.id) filter (where (p.embed_model is distinct from ${model}) and p.embed_failures < ${EMBED_FAILURES_MAX})::int as waiting,
        count(p.id) filter (where (p.embed_model is distinct from ${model}) and p.embed_failures >= ${EMBED_FAILURES_MAX})::int as failing
      from content.search_passages p
      join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id`)) as unknown as IndexStatus[];
    return r!;
  }
}
