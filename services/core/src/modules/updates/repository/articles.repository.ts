import { Inject, Injectable } from '@nestjs/common';
import { changesBetween, type ClaimCheck, type SecondReading, type UpdateDocument } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { articles, events } from '@skillrx/db/schema/updates';
import { and, arrayContains, asc, desc, eq, gte, inArray, isNotNull, isNull, notExists, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { currentTraceId } from '../../../platform/trace';
import type { Correction, LiveVersion, ReadableUpdate, StoredUpdate } from '../domain/model';
import type { Verdict } from '../domain/lifecycle';
import type { Articles, Over, NewDraft, Outcome, SignOff } from './articles';

type Row = typeof articles.$inferSelect;
type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

const correctionsOf = (r: Pick<Row, 'corrections'>): Correction[] => (r.corrections as Array<Omit<Correction, 'at'> & { at: string }>).map((c) => ({ ...c, at: new Date(c.at) }));
type LiveRow = Pick<Row, 'live' | 'liveHash' | 'liveVersion' | 'publishedAt' | 'checkedAt' | 'checkedBy' | 'corrections'>;
const liveOf = (r: LiveRow): LiveVersion | null =>
  r.live ? { document: r.live as UpdateDocument, hash: r.liveHash!, version: r.liveVersion, publishedAt: r.publishedAt!, checkedAt: r.checkedAt!, checkedBy: r.checkedBy!, corrections: correctionsOf(r) } : null;
const toUpdate = (r: Row): StoredUpdate => ({
  id: r.id,
  slug: r.slug,
  origin: r.origin as StoredUpdate['origin'],
  findId: r.findId,
  draft: r.draft ? { document: r.draft as UpdateDocument, hash: r.draftHash!, claims: r.draftClaims as ClaimCheck[], reading: r.draftReading as SecondReading, at: r.draftAt ?? r.createdAt, sentBackFor: r.sentBackFor } : null,
  live: liveOf(r),
  withdrawn: r.withdrawnAt ? { reason: r.withdrawnFor ?? '', at: r.withdrawnAt } : null,
});
const readable = and(isNotNull(articles.live), isNull(articles.withdrawnAt));
const NO_DRAFT = { draft: null, draftHash: null, draftClaims: null, draftReading: null, draftAt: null, sentBackFor: null } as const;

@Injectable()
export class DrizzleArticles implements Articles {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async feed(specialtyId: string, since: Date, savedIds: readonly string[], max: number): Promise<ReadableUpdate[]> {
    const inWindow = and(arrayContains(articles.specialties, [specialtyId]), gte(articles.publishedAt, since));
    const rows = await this.handle.db
      .select()
      .from(articles)
      .where(and(readable, savedIds.length ? or(inWindow, inArray(articles.id, [...savedIds])) : inWindow))
      .orderBy(desc(articles.publishedAt), desc(articles.id))
      .limit(max);
    return rows.map((r) => ({ id: r.id, live: liveOf(r)! }));
  }

  async latest(max: number): Promise<ReadableUpdate[]> {
    const { id, live, liveHash, liveVersion, publishedAt, checkedAt, checkedBy, corrections } = articles;
    const rows = await this.handle.db.select({ id, live, liveHash, liveVersion, publishedAt, checkedAt, checkedBy, corrections }).from(articles).where(readable).orderBy(desc(articles.publishedAt), desc(articles.id)).limit(max);
    return rows.map((r) => ({ id: r.id, live: liveOf(r)! }));
  }

  async readable(slug: string): Promise<ReadableUpdate | null> {
    const [r] = await this.handle.db.select().from(articles).where(and(readable, eq(articles.slug, slug))).limit(1);
    return r ? { id: r.id, live: liveOf(r)! } : null;
  }

  async byId(id: string): Promise<StoredUpdate | null> {
    const [r] = await this.handle.db.select().from(articles).where(eq(articles.id, id)).limit(1);
    return r ? toUpdate(r) : null;
  }

  async bySlug(slug: string): Promise<StoredUpdate | null> {
    const [r] = await this.handle.db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
    return r ? toUpdate(r) : null;
  }

  async list(max: number): Promise<StoredUpdate[]> {
    const rows = await this.handle.db
      .select()
      .from(articles)
      .where(or(isNotNull(articles.draft), isNotNull(articles.live)))
      // What waits for a doctor is never pushed off the list by what is done.
      .orderBy(sql`${articles.draft} is null`, desc(sql`coalesce(${articles.draftAt}, ${articles.checkedAt}, ${articles.createdAt})`))
      .limit(max);
    return rows.map(toUpdate);
  }

  async untidy(): Promise<StoredUpdate[]> {
    const settled = this.handle.db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.articleId, articles.id), or(isNotNull(events.actorId), sql`${events.detail}->>'tidied' = 'true'`)));
    const rows = await this.handle.db
      .select()
      .from(articles)
      .where(and(eq(articles.origin, 'engine'), isNotNull(articles.findId), isNotNull(articles.draft), isNull(articles.live), isNull(articles.sentBackFor), eq(articles.draftReading, 'done'), sql`${articles.draftClaims} @> '[{"state":"look"}]'::jsonb`, notExists(settled)))
      .orderBy(asc(articles.createdAt), asc(articles.id));
    return rows.map(toUpdate);
  }

  async titles(specialtyId: string): Promise<string[]> {
    const newest = sql`coalesce(${articles.draft}, ${articles.live})`;
    const rows = await this.handle.db
      .select({ title: sql<string>`${newest}->>'title'` })
      .from(articles)
      .where(and(or(isNotNull(articles.draft), readable), sql`${newest}->'specialties' @> ${JSON.stringify([specialtyId])}::jsonb`));
    return rows.map((r) => r.title);
  }

  saveDraft(d: NewDraft, now: Date, over?: Over | null): Promise<StoredUpdate | null> {
    return this.handle.db.transaction(async (tx) => {
      const [was] = await tx.select({ id: articles.id, hash: articles.draftHash, sentBackFor: articles.sentBackFor, liveHash: articles.liveHash, withdrawnAt: articles.withdrawnAt }).from(articles).where(eq(articles.slug, d.document.slug)).limit(1).for('update');
      if (over !== undefined && (over ? was?.hash !== over.hash || was.sentBackFor !== over.sentBackFor : !!was)) return null;
      // A doctor may have acted since the build's file was compared with it (its originals are opened in between).
      if (over?.shipped && (was!.liveHash !== over.shipped.liveHash || was!.withdrawnAt || (await this.drafted(tx, was!.id, d.hash)))) return null;
      // Two runs of the engine on one document: the first draft stands.
      if (over === null && d.findId && (await tx.select({ id: articles.id }).from(articles).where(eq(articles.findId, d.findId)).limit(1)).length) return null;
      const set = { origin: d.origin, findId: d.findId, draft: d.document, draftHash: d.hash, draftClaims: d.claims, draftReading: d.reading, draftAt: now, sentBackFor: null };
      const [r] = await tx
        .insert(articles)
        .values({ slug: d.document.slug, ...set, createdAt: now })
        // Someone else's row by this name, kept since the look above, is never written over by one who asked for none.
        .onConflictDoUpdate({ target: articles.slug, set, ...(over === null ? { setWhere: sql`false` } : {}) })
        .returning();
      if (!r) return null;
      await this.note(tx, r.id, 'drafted', d.actorId, { hash: d.hash, origin: d.origin, ...(d.tidied ? { tidied: true } : {}) }, now);
      return toUpdate(r);
    });
  }

  async cameShipped(id: string, hash: string): Promise<boolean> {
    const e = await this.drafted(this.handle.db, id, hash);
    return !!e && e.actorId === null && e.origin === 'hand';
  }

  async wasDraft(id: string, hash: string): Promise<boolean> {
    return !!(await this.drafted(this.handle.db, id, hash));
  }

  /** The last time this version was kept as a draft. */
  private async drafted(db: Pick<DbHandle['db'], 'select'>, id: string, hash: string): Promise<{ actorId: string | null; origin: string } | undefined> {
    const [r] = await db
      .select({ actorId: events.actorId, origin: sql<string>`${events.detail}->>'origin'` })
      .from(events)
      .where(and(eq(events.articleId, id), eq(events.what, 'drafted'), sql`${events.detail}->>'hash' = ${hash}`))
      .orderBy(desc(events.at))
      .limit(1);
    return r;
  }

  async recheck(id: string, hash: string, reading: SecondReading, claims: ClaimCheck[]): Promise<boolean> {
    const rows = await this.handle.db
      .update(articles)
      .set({ draftClaims: claims, draftReading: reading })
      .where(and(eq(articles.id, id), eq(articles.draftHash, hash)))
      .returning({ id: articles.id });
    return rows.length > 0;
  }

  discard(id: string, decide: (u: StoredUpdate | null) => Verdict, actorId: string, now: Date): Promise<Outcome> {
    return this.change(id, decide, 'discarded', actorId, {}, now, () => NO_DRAFT);
  }

  publish(id: string, decide: (u: StoredUpdate | null) => Verdict, by: SignOff, now: Date): Promise<Outcome> {
    return this.change(id, decide, 'published', by.actorId, { checkedBy: by.checkedBy, seen: by.seen, correction: by.correction }, now, (u) => ({
      ...NO_DRAFT,
      live: u.draft!.document,
      liveHash: u.draft!.hash,
      liveVersion: (u.live?.version ?? 0) + 1,
      corrections: u.live && by.correction ? [{ version: u.live.version + 1, at: now, note: by.correction, changes: changesBetween(u.live.document, u.draft!.document) }, ...u.live.corrections] : (u.live?.corrections ?? []),
      specialties: u.draft!.document.specialties,
      publishedAt: u.live?.publishedAt ?? now,
      checkedAt: now,
      checkedBy: by.checkedBy,
      reviewerId: by.actorId,
      withdrawnAt: null,
      withdrawnFor: null,
    }));
  }

  sendBack(id: string, decide: (u: StoredUpdate | null) => Verdict, reason: string, actorId: string, now: Date): Promise<Outcome> {
    return this.change(id, decide, 'sentBack', actorId, { reason }, now, () => ({ sentBackFor: reason }));
  }

  withdraw(id: string, decide: (u: StoredUpdate | null) => Verdict, reason: string, actorId: string, now: Date): Promise<Outcome> {
    return this.change(id, decide, 'withdrawn', actorId, { reason }, now, () => ({ withdrawnAt: now, withdrawnFor: reason }));
  }

  private change(id: string, decide: (u: StoredUpdate | null) => Verdict, what: string, actorId: string, detail: Record<string, unknown>, now: Date, set: (u: StoredUpdate) => Partial<Row>): Promise<Outcome> {
    return this.handle.db.transaction(async (tx): Promise<Outcome> => {
      const [row] = await tx.select().from(articles).where(eq(articles.id, id)).limit(1).for('update');
      const was = row ? toUpdate(row) : null;
      const verdict = decide(was);
      if (verdict.kind === 'no') return verdict;
      if (verdict.kind === 'same') return { kind: 'same', update: was! };
      const [r] = await tx.update(articles).set(set(was!)).where(eq(articles.id, id)).returning();
      await this.note(tx, id, what, actorId, { ...detail, hash: what === 'sentBack' || what === 'discarded' ? row!.draftHash : r!.liveHash }, now);
      return { kind: 'done', update: toUpdate(r!) };
    });
  }

  private async note(tx: Tx, articleId: string, what: string, actorId: string | null, detail: Record<string, unknown>, at: Date): Promise<void> {
    await tx.insert(events).values({ articleId, what, actorId, detail, traceId: currentTraceId(), at });
  }
}
