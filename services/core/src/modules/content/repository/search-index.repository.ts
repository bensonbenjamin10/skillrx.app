import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type TopicDocument, type TopicDocumentV1, upgradeStored } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { chapters, searchPassages, topics, topicVersions } from '@skillrx/db/schema/content';
import { and, asc, eq, inArray, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { log } from '../../../platform/log';
import { passagesOf, sectionIds } from '../domain/passages';
import type { Tx } from './audit.repository';
import { EMBED_FAILURES_MAX, type IndexStatus, type SearchIndex, type Unembedded, type UnindexedVersion } from './search-index';
import { LOCKS } from '../../../platform/locks';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
/** The indexer's tick lock: one replica embeds at a time, so a passage is never paid for, or failed, twice. */
const TICK_LOCK = [LOCKS.contentSearchTick, 1] as const;
/** As reminders' lock (ADR-0006): the lock's own connection idles while the tick calls the vendor, a few minutes at most. */
const LOCK_IDLE_TIMEOUT = '300s';
/** Not a block id (those start and end with a letter or digit) and not the opening (''): matches no saved section. */
const STRAY_SECTION = '-';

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
    sectionId: p.sectionId,
    text: p.text,
    pageFrom: p.pageFrom,
    pageTo: p.pageTo,
    segments: p.segments,
    topicSegments: doc.topic.segments.map((s) => s.segment),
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
  // Duplicates of one text carry the same text, so any of their vectors will do; one of another model is re-embedded in place.
  await tx.delete(searchPassages).where(and(eq(searchPassages.topicId, topicId), ne(searchPassages.versionId, versionId)));
}

/** A withdrawn topic leaves the index in the withdraw's transaction (reads also join the live version). */
export async function unindexTopic(tx: Tx, topicId: string): Promise<void> {
  await tx.delete(searchPassages).where(eq(searchPassages.topicId, topicId));
}

/** All rows, or one topic's. */
const topicOf = (slug: string | null) => (slug ? sql`${searchPassages.topicId} = (select id from content.topics where slug = ${slug})` : sql`true`);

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

  async sectionless(limit: number): Promise<UnindexedVersion[]> {
    const rows = await this.handle.db
      .select({ slug: topics.slug, versionId: topics.liveVersionId })
      .from(topics)
      .where(sql`exists (select 1 from content.search_passages p where p.version_id = ${topics.liveVersionId} and p.kind = 'block' and p.section_id is null)`)
      .orderBy(asc(topics.slug))
      .limit(limit);
    return rows.map((r) => ({ slug: r.slug, versionId: r.versionId! }));
  }

  fillSections(slug: string, versionId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      // The topic's lock, as the backfill: a publish racing the fill waits, and its own rows come in with their sections.
      const [t] = await tx.select({ liveVersionId: topics.liveVersionId }).from(topics).where(eq(topics.slug, slug)).for('update');
      if (!t || t.liveVersionId !== versionId) return 0;
      const [v] = await tx.select({ d: topicVersions.document }).from(topicVersions).where(eq(topicVersions.id, versionId)).limit(1);
      if (!v) return 0;
      // By block, never by piece: the rows were cut from this document's blocks, however the cutting has changed since.
      const ids = sectionIds(upgradeStored(v.d as TopicDocument | TopicDocumentV1).blocks);
      const map = [...ids].map(([block, section]) => ({ block, section }));
      // A block the document does not hold cannot be (the rows are this version's own). Filed under STRAY_SECTION, which
      // no block id can be and so no save can name: the fill always finishes, and such a row is never found under Saved.
      const rows = (await tx.execute(sql`
        update content.search_passages p
           set section_id = coalesce((select m.section from jsonb_to_recordset(${JSON.stringify(map)}::jsonb) as m(block text, section text) where m.block = p.anchor_id), ${STRAY_SECTION})
         where p.version_id = ${versionId} and p.kind = 'block' and p.section_id is null
        returning p.anchor_id as "anchorId"`)) as unknown as Array<{ anchorId: string }>;
      const strays = rows.filter((r) => !ids.has(r.anchorId)).length;
      if (strays) log.warn('SEARCH_INDEX_SECTION_STRAY', 'passages of blocks their own version does not hold were set aside from Saved search', { slug, count: strays });
      return rows.length;
    });
  }

  async segmentless(limit: number): Promise<UnindexedVersion[]> {
    const rows = await this.handle.db
      .select({ slug: topics.slug, versionId: topics.liveVersionId })
      .from(topics)
      .where(sql`exists (select 1 from content.search_passages p where p.version_id = ${topics.liveVersionId} and p.topic_segments is null)`)
      .orderBy(asc(topics.slug))
      .limit(limit);
    return rows.map((r) => ({ slug: r.slug, versionId: r.versionId! }));
  }

  fillTopicSegments(slug: string, versionId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      // The topic's lock, as the other fills: a publish racing this one waits, and its own rows come in already knowing.
      const [t] = await tx.select({ liveVersionId: topics.liveVersionId }).from(topics).where(eq(topics.slug, slug)).for('update');
      if (!t || t.liveVersionId !== versionId) return 0;
      const [v] = await tx.select({ d: topicVersions.document }).from(topicVersions).where(eq(topicVersions.id, versionId)).limit(1);
      if (!v) return 0;
      const topicSegments = upgradeStored(v.d as TopicDocument | TopicDocumentV1).topic.segments.map((s) => s.segment);
      // Every kind of row, by the one test `segmentless` and the status use: a filled version never comes back.
      const rows = await tx
        .update(searchPassages)
        .set({ topicSegments })
        .where(and(eq(searchPassages.versionId, versionId), isNull(searchPassages.topicSegments)))
        .returning({ id: searchPassages.id });
      return rows.length;
    });
  }

  async retryRefused(slug: string | null): Promise<number> {
    const rows = await this.handle.db
      .update(searchPassages)
      .set({ embedFailures: 0 })
      .where(and(topicOf(slug), sql`${searchPassages.embedFailures} > 0`))
      .returning({ id: searchPassages.id });
    return rows.length;
  }

  async dropVectors(slug: string | null): Promise<number> {
    const rows = await this.handle.db
      .update(searchPassages)
      .set({ embedding: null, embedModel: null, embeddedAt: null, embedFailures: 0 })
      .where(topicOf(slug))
      .returning({ id: searchPassages.id });
    return rows.length;
  }

  withTickLock(fn: () => Promise<void>): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      const [row] = (await tx.execute(sql`select pg_try_advisory_xact_lock(${TICK_LOCK[0]}, ${TICK_LOCK[1]}) as got`)) as unknown as [{ got: boolean }];
      if (!row?.got) return false;
      await tx.execute(sql.raw(`set local idle_in_transaction_session_timeout = '${LOCK_IDLE_TIMEOUT}'`));
      await fn();
      return true;
    });
  }

  async status(model: string, slug: string | null): Promise<IndexStatus> {
    const one = slug ? sql`and t.slug = ${slug}` : sql``;
    const [r] = (await this.handle.db.execute(sql`
      select
        (select count(*) from content.topics t where t.live_version_id is not null ${one})::int as "liveTopics",
        count(distinct p.topic_id)::int as "indexedTopics",
        count(p.id)::int as passages,
        count(p.id) filter (where p.embed_model = ${model})::int as embedded,
        count(p.id) filter (where (p.embed_model is distinct from ${model}) and p.embed_failures < ${EMBED_FAILURES_MAX})::int as waiting,
        count(p.id) filter (where (p.embed_model is distinct from ${model}) and p.embed_failures >= ${EMBED_FAILURES_MAX})::int as failing,
        count(p.id) filter (where p.kind = 'block' and p.section_id is null)::int as sectionless,
        count(p.id) filter (where p.topic_segments is null)::int as segmentless
      from content.search_passages p
      join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id ${one}`)) as unknown as IndexStatus[];
    return r!;
  }
}
