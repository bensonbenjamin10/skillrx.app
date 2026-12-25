import { Inject, Injectable } from '@nestjs/common';
import { type TopicDocument, type TopicDocumentV1, upgradeStored } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { books, chapters, topics, topicVersions } from '@skillrx/db/schema/content';
import { and, asc, desc, eq, getTableColumns, inArray, isNotNull, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { Decision } from '../domain/lifecycle';
import { summaryOf } from '../domain/version-summary';
import type { TopicRecord, TopicState, VersionRecord, VersionStatus } from '../domain/model';
import { writeAudit, type Tx } from './audit.repository';
import { indexLiveVersion, unindexTopic } from './search-index.repository';
import { dropConcepts, writeConcepts } from './concepts.repository';
import type { Actor, LiveTopic, MutateResult, NoteFacts, SavedAsk, SavedFact, Topics } from './topics';

type Q = DbHandle['db'] | Tx;
type VersionRow = Omit<typeof topicVersions.$inferSelect, 'document' | 'meta' | 'outline' | 'checks'> & { title: string };

const topicCols = {
  id: topics.id,
  slug: topics.slug,
  chapterId: topics.chapterId,
  bookSlug: books.slug,
  chapterNumber: chapters.number,
  sortOrder: topics.sortOrder,
  liveVersionId: topics.liveVersionId,
  withdrawnAt: topics.withdrawnAt,
};
// A version's header: neither its document nor the summary lists read of it.
const { document: _document, meta: _meta, outline: _outline, checks: _checks, ...versionTable } = getTableColumns(topicVersions);
const versionCols = { ...versionTable, title: sql<string>`${topicVersions.document}->'topic'->>'title'` };

const toVersion = (r: VersionRow): VersionRecord => ({
  id: r.id,
  version: r.version,
  status: r.status as VersionStatus,
  title: r.title,
  contentHash: r.contentHash,
  provenance: {
    bookSlug: r.sourceBookSlug,
    bookTitle: r.sourceBookTitle,
    edition: r.sourceEdition,
    bookShortLabel: r.sourceBookShortLabel,
    chapterNumber: r.sourceChapterNumber,
    chapterTitle: r.sourceChapterTitle,
    pageFrom: r.sourcePageFrom,
    pageTo: r.sourcePageTo,
    draftingModel: r.draftingModel,
    draftedAt: r.draftedAt,
    reviewModel: r.reviewModel,
  },
  editedBy: r.editedBy,
  signOff:
    r.signedOffBy && r.reviewerDisplay && r.signedOffAt
      ? { by: r.signedOffBy, reviewer: r.reviewerDisplay, note: r.signOffNote ?? '', at: r.signedOffAt, selfReviewed: r.selfReviewed ?? false }
      : null,
  withdrawn: r.withdrawnAt ? { at: r.withdrawnAt, reason: r.withdrawReason ?? '' } : null,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

const draftValues = (d: Extract<Decision, { kind: 'createDraft' }>['draft'], actor: Actor, now: Date) => ({
  status: 'draft',
  schemaVersion: d.document.schemaVersion,
  document: d.document,
  // What lists read of the document without opening it, written with it (R1-93).
  ...summaryOf(d.document),
  contentHash: d.contentHash,
  sourceBookSlug: d.provenance.bookSlug,
  sourceBookTitle: d.provenance.bookTitle,
  sourceEdition: d.provenance.edition,
  sourceBookShortLabel: d.provenance.bookShortLabel,
  sourceChapterNumber: d.provenance.chapterNumber,
  sourceChapterTitle: d.provenance.chapterTitle,
  sourcePageFrom: d.provenance.pageFrom,
  sourcePageTo: d.provenance.pageTo,
  draftingModel: d.provenance.draftingModel,
  draftedAt: d.provenance.draftedAt,
  reviewModel: d.provenance.reviewModel,
  editedBy: actor.doctorId,
  updatedAt: now,
});

@Injectable()
export class DrizzleTopics implements Topics {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private topicQuery(q: Q) {
    return q.select(topicCols).from(topics).innerJoin(chapters, eq(chapters.id, topics.chapterId)).innerJoin(books, eq(books.id, chapters.bookId));
  }

  private async versionsOf(q: Q, topicIds: string[]): Promise<Map<string, VersionRecord[]>> {
    const out = new Map<string, VersionRecord[]>(topicIds.map((id) => [id, []]));
    if (!topicIds.length) return out;
    const rows = await q.select(versionCols).from(topicVersions).where(inArray(topicVersions.topicId, topicIds)).orderBy(desc(topicVersions.version));
    for (const r of rows) out.get(r.topicId)?.push(toVersion(r));
    return out;
  }

  private async stateOf(q: Q, topic: TopicRecord | undefined): Promise<TopicState | null> {
    if (!topic) return null;
    return { topic, versions: (await this.versionsOf(q, [topic.id])).get(topic.id) ?? [] };
  }

  async find(slug: string): Promise<TopicState | null> {
    const [t] = await this.topicQuery(this.handle.db).where(eq(topics.slug, slug)).limit(1);
    return this.stateOf(this.handle.db, t);
  }

  async list(): Promise<TopicState[]> {
    const ts = await this.topicQuery(this.handle.db).orderBy(asc(books.slug), asc(chapters.number), asc(topics.sortOrder), asc(topics.slug));
    const vs = await this.versionsOf(this.handle.db, ts.map((t) => t.id));
    return ts.map((topic) => ({ topic, versions: vs.get(topic.id) ?? [] }));
  }

  async live(slug: string): Promise<LiveTopic | null> {
    const [r] = await this.handle.db
      .select({ slug: topics.slug, version: versionCols, document: topicVersions.document, pagesVerified: books.pagesVerified })
      .from(topics)
      .innerJoin(chapters, eq(chapters.id, topics.chapterId))
      .innerJoin(books, eq(books.id, chapters.bookId))
      .innerJoin(topicVersions, and(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'published')))
      .where(eq(topics.slug, slug))
      .limit(1);
    return r ? { slug: r.slug, pagesVerified: r.pagesVerified, version: toVersion(r.version), document: upgradeStored(r.document as TopicDocument | TopicDocumentV1) } : null;
  }

  async liveSlugs(slugs: readonly string[]): Promise<string[]> {
    if (!slugs.length) return [];
    const rows = await this.handle.db
      .select({ slug: topics.slug })
      .from(topics)
      .innerJoin(topicVersions, and(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'published')))
      .where(and(inArray(topics.slug, [...slugs]), isNotNull(topicVersions.signedOffBy), isNotNull(topicVersions.reviewerDisplay), isNotNull(topicVersions.signedOffAt)));
    return rows.map((r) => r.slug);
  }

  async noteFacts(asks: ReadonlyArray<{ slug: string; blockId: string | null }>): Promise<NoteFacts[]> {
    if (!asks.length) return [];
    const doc = topicVersions.document;
    const asked = sql.join(asks.map((a) => sql`(${a.slug}::text, ${a.blockId}::text)`), sql`, `);
    // One pass over the note's blocks answers everything about them (its length, the asked block's place, its sections,
    // the blocks only some segments see, the questions it shows): unrolling them once a fact doubles this query's time.
    const facts = sql`lateral (select count(*)::int as blocks,
        min(x.i - 1) filter (where x.b->>'id' = a.block_id)::int as block_index,
        coalesce(jsonb_agg(jsonb_build_object('index', x.i - 1, 'title', x.b->>'text', 'minutes', x.b->'minutes') order by x.i) filter (where x.b->>'type' = 'heading' and x.b->>'level' = '1'), '[]'::jsonb) as sections,
        coalesce(jsonb_agg(jsonb_build_object('index', x.i - 1, 'segments', x.b->'segments') order by x.i) filter (where jsonb_typeof(x.b->'segments') = 'array'), '[]'::jsonb) as narrowed,
        array_agg(x.b->>'questionId') filter (where x.b->>'type' = 'question') as asked
      from jsonb_array_elements(${doc}->'blocks') with ordinality as x(b, i)) as f`;
    // The quick checks: the questions the note's question blocks show (the same set as the answer key's `checkIds`).
    const checks = sql<NoteFacts['checks']>`coalesce((select jsonb_agg(jsonb_build_object('id', q->>'id', 'correct', q->>'correct')) from jsonb_array_elements(${doc}->'questions') as q where q->>'id' = any(f.asked)), '[]'::jsonb)`;
    const segments = sql<string[]>`coalesce((select jsonb_agg(s->>'segment') from jsonb_array_elements(${doc}->'topic'->'segments') as s), '[]'::jsonb)`;
    const rows = await this.handle.db
      .select({ slug: topics.slug, blocks: sql<number>`f.blocks`, blockIndex: sql<number | null>`f.block_index`, checks, segments, sections: sql<NoteFacts['sections']>`f.sections`, narrowed: sql<NoteFacts['narrowed']>`f.narrowed` })
      .from(sql`(values ${asked}) as a(slug, block_id)`)
      .innerJoin(topics, sql`${topics.slug} = a.slug`)
      .innerJoin(topicVersions, and(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'published'), isNotNull(topicVersions.signedOffAt)))
      .innerJoin(facts, sql`true`);
    return rows.map((r) => ({ slug: r.slug, blocks: Number(r.blocks), blockIndex: r.blockIndex === null ? null : Number(r.blockIndex), checks: r.checks, segments: r.segments, sections: r.sections.map((s) => ({ ...s, minutes: s.minutes ?? null })), narrowed: r.narrowed }));
  }

  async savedFacts(asks: ReadonlyArray<SavedAsk>): Promise<SavedFact[]> {
    if (!asks.length) return [];
    // One row a note, however many of its sections and questions are asked about: each document is opened once.
    const bySlug = new Map<string, { section: Set<string>; question: Set<string> }>();
    for (const a of asks) {
      const ids = bySlug.get(a.slug) ?? { section: new Set<string>(), question: new Set<string>() };
      ids[a.kind].add(a.anchorId);
      bySlug.set(a.slug, ids);
    }
    const doc = topicVersions.document;
    const asked = sql.join([...bySlug].map(([slug, ids]) => sql`(${slug}::text, ${JSON.stringify([...ids.section])}::jsonb, ${JSON.stringify([...ids.question])}::jsonb)`), sql`, `);
    const headings = sql<Record<string, unknown>>`coalesce((select jsonb_object_agg(b->>'id', b->'text') from jsonb_array_elements(${doc}->'blocks') as b where b->>'type' = 'heading' and b->>'level' = '1' and b->>'id' in (select jsonb_array_elements_text(a.sections))), '{}'::jsonb)`;
    const stems = sql<Record<string, unknown>>`coalesce((select jsonb_object_agg(q->>'id', q->'stem') from jsonb_array_elements(${doc}->'questions') as q where q->>'id' in (select jsonb_array_elements_text(a.questions))), '{}'::jsonb)`;
    const rows = await this.handle.db
      .select({ slug: topics.slug, topicTitle: sql<string>`${doc}->'topic'->>'title'`, headings, stems })
      .from(sql`(values ${asked}) as a(slug, sections, questions)`)
      .innerJoin(topics, sql`${topics.slug} = a.slug`)
      .innerJoin(topicVersions, and(eq(topicVersions.id, topics.liveVersionId), eq(topicVersions.status, 'published'), isNotNull(topicVersions.signedOffAt)));
    const live = new Map(rows.map((r) => [r.slug, r]));
    return asks.flatMap((a) => {
      const note = live.get(a.slug);
      if (!note) return [];
      // The opening is not a block: it is there as long as the note is, under the note's title.
      const from = a.kind === 'question' ? note.stems : note.headings;
      const found = a.kind === 'section' && a.anchorId === '' ? note.topicTitle : Object.hasOwn(from, a.anchorId) ? from[a.anchorId] : null;
      return [{ ...a, topicTitle: note.topicTitle, found: found ?? null }];
    });
  }

  /** A version's document as v2: a version stored as v1 is upgraded for reading, its stored row untouched (ADR-0008 §1). */
  document(versionId: string): Promise<TopicDocument | null> {
    return this.documentIn(this.handle.db, versionId);
  }

  private async documentIn(q: Q, versionId: string): Promise<TopicDocument | null> {
    const [r] = await q.select({ d: topicVersions.document }).from(topicVersions).where(eq(topicVersions.id, versionId)).limit(1);
    return r ? upgradeStored(r.d as TopicDocument | TopicDocumentV1) : null;
  }

  async stored(versionId: string): Promise<{ document: unknown; contentHash: string } | null> {
    const [r] = await this.handle.db
      .select({ document: topicVersions.document, contentHash: topicVersions.contentHash })
      .from(topicVersions)
      .where(eq(topicVersions.id, versionId))
      .limit(1);
    return r ?? null;
  }

  mutate(slug: string, decide: (state: TopicState | null) => Decision, actor: Actor, now: Date): Promise<MutateResult> {
    return this.handle.db.transaction(async (tx) => {
      // Lock the topic row only (not its chapter or book), so work on other topics is never queued behind this one.
      const lock = async () => {
        await tx.select({ id: topics.id }).from(topics).where(eq(topics.slug, slug)).for('update');
        return this.stateOf(tx, (await this.topicQuery(tx).where(eq(topics.slug, slug)).limit(1))[0]);
      };
      let state = await lock();
      let d = decide(state);
      if (d.kind === 'createDraft' && !state) {
        const inserted = await tx
          .insert(topics)
          .values({ slug, chapterId: d.placement!.chapterId, sortOrder: d.placement!.sortOrder, createdAt: now, updatedAt: now })
          .onConflictDoNothing({ target: topics.slug })
          .returning({ id: topics.id });
        // Lost a race with another first import: decide again on the winner's topic, under its lock.
        state = await lock();
        if (!inserted.length) d = decide(state);
      }
      if (d.kind === 'refuse') return { ok: false as const, refusal: d.refusal };
      if (!state) throw new Error(`content: decision ${d.kind} on a topic that does not exist`);
      if (d.kind === 'noop') return { ok: true as const, state, changed: false };
      await this.apply(tx, state, d, actor, now);
      return { ok: true as const, state: (await lock())!, changed: true };
    });
  }

  private async apply(tx: Tx, s: TopicState, d: Exclude<Decision, { kind: 'refuse' | 'noop' }>, actor: Actor, now: Date): Promise<void> {
    const t = s.topic;
    const draft = s.versions.find((v) => v.status === 'draft');
    const setTopic = (v: Partial<typeof topics.$inferInsert>) => tx.update(topics).set({ ...v, updatedAt: now }).where(eq(topics.id, t.id));
    switch (d.kind) {
      case 'createDraft':
        await tx.insert(topicVersions).values({ topicId: t.id, version: d.version, ...draftValues(d.draft, actor, now), createdAt: now });
        if (d.placement) await setTopic({ chapterId: d.placement.chapterId, sortOrder: d.placement.sortOrder });
        break;
      case 'replaceDraft':
        await tx.update(topicVersions).set(draftValues(d.draft, actor, now)).where(eq(topicVersions.id, draft!.id));
        if (d.placement) await setTopic({ chapterId: d.placement.chapterId, sortOrder: d.placement.sortOrder });
        break;
      case 'discardDraft':
        await tx.update(topicVersions).set({ status: 'discarded', updatedAt: now }).where(eq(topicVersions.id, draft!.id));
        break;
      case 'publish': {
        await tx
          .update(topicVersions)
          .set({
            status: 'published',
            signedOffBy: actor.doctorId,
            reviewerDisplay: d.signOff.reviewer,
            signOffNote: d.signOff.note,
            selfReviewed: d.signOff.selfReviewed,
            signedOffAt: now,
            updatedAt: now,
          })
          .where(eq(topicVersions.id, draft!.id));
        await setTopic({ liveVersionId: draft!.id, withdrawnAt: null, chapterId: d.placement.chapterId, sortOrder: d.placement.sortOrder });
        // The search index and the concept rows change with the live version, in the same transaction (ADR-0014, ADR-0025).
        const doc = (await this.documentIn(tx, draft!.id))!;
        await indexLiveVersion(tx, t.id, draft!.id, d.placement.chapterId, doc, now);
        await writeConcepts(tx, t.id, draft!.id, d.placement.chapterId, doc);
        break;
      }
      case 'withdraw':
        await tx.update(topicVersions).set({ withdrawnAt: now, withdrawReason: d.reason, updatedAt: now }).where(eq(topicVersions.id, t.liveVersionId!));
        await setTopic({ liveVersionId: null, withdrawnAt: now });
        await unindexTopic(tx, t.id);
        await dropConcepts(tx, t.id);
        break;
    }
    await writeAudit(tx, actor, { action: d.audit.action, target: `topic:${t.slug}`, version: d.audit.version, detail: d.audit.detail }, now);
  }
}
