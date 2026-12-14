import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { rxAsks, rxOpeners } from '@skillrx/db/schema/learning';
import { and, count, desc, eq, gt, inArray, isNotNull, lt, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { AskState, DayBudget, NewAsk, OpenersKey, Reserved, RxAsks, StoredAsk } from './rx-asks';
import { LOCKS } from '../../../platform/locks';

type Row = typeof rxAsks.$inferSelect;
const toAsk = (r: Row): StoredAsk => ({ ...r, state: r.state as AskState, reading: r.reading as StoredAsk['reading'], reply: r.reply as StoredAsk['reply'] });

/** Advisory lock namespace for one doctor's asks to Rx (the daily limit). */
export const ASK_LOCK = LOCKS.learningAsks;

type Reader = Pick<DbHandle['db'], 'select'>;

@Injectable()
export class DrizzleRxAsks implements RxAsks {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  reserve(ask: NewAsk, now: Date, budget: DayBudget): Promise<Reserved> {
    return this.db.transaction(async (tx): Promise<Reserved> => {
      // One doctor's asks are counted and written one at a time: the limit holds for asks sent at once.
      await tx.execute(sql`select pg_advisory_xact_lock(${ASK_LOCK}, hashtext(${ask.doctorId}))`);
      const [prior] = await tx.select().from(rxAsks).where(eq(rxAsks.id, ask.id)).limit(1);
      if (prior) return { kind: 'existing', ask: toAsk(prior) };
      await tx.delete(rxAsks).where(and(eq(rxAsks.doctorId, ask.doctorId), lt(rxAsks.createdAt, budget.purgeBefore)));
      if ((await counted(tx, ask.doctorId, ask.day, budget.staleBefore)) >= budget.max) return { kind: 'limited' };
      const [tries] = await tx.select({ n: count() }).from(rxAsks).where(and(eq(rxAsks.doctorId, ask.doctorId), eq(rxAsks.day, ask.day)));
      if (Number(tries?.n ?? 0) >= budget.attemptsMax) return { kind: 'limited' };
      // The id is the app's: another doctor's same id written between the read and here is `existing`, not an error.
      const [row] = await tx.insert(rxAsks).values({ ...ask, state: 'pending', createdAt: now }).onConflictDoNothing({ target: rxAsks.id }).returning();
      if (row) return { kind: 'reserved', ask: toAsk(row) };
      const [other] = await tx.select().from(rxAsks).where(eq(rxAsks.id, ask.id)).limit(1);
      return { kind: 'existing', ask: toAsk(other!) };
    });
  }

  async byId(id: string): Promise<StoredAsk | null> {
    const [r] = await this.db.select().from(rxAsks).where(eq(rxAsks.id, id)).limit(1);
    return r ? toAsk(r) : null;
  }

  used(doctorId: string, day: string, staleBefore: Date): Promise<number> {
    return counted(this.db, doctorId, day, staleBefore);
  }

  async finish(id: string, end: { state: Exclude<AskState, 'pending'>; reply: StoredAsk['reply']; failure: string | null }, now: Date): Promise<boolean> {
    const rows = await this.db
      .update(rxAsks)
      .set({ state: end.state, reply: end.reply, failure: end.failure, answeredAt: now })
      .where(and(eq(rxAsks.id, id), eq(rxAsks.state, 'pending')))
      .returning({ id: rxAsks.id });
    return rows.length > 0;
  }

  async cancel(id: string, doctorId: string, now: Date): Promise<StoredAsk | null> {
    await this.db
      .update(rxAsks)
      .set({ state: 'failed', failure: 'RX_CANCELLED', answeredAt: now })
      .where(and(eq(rxAsks.id, id), eq(rxAsks.doctorId, doctorId), eq(rxAsks.state, 'pending')));
    const ask = await this.byId(id);
    return ask && ask.doctorId === doctorId ? ask : null;
  }

  async report(id: string, doctorId: string, reason: string | null, now: Date): Promise<Date | null> {
    const [r] = await this.db
      .update(rxAsks)
      .set({ reportedAt: sql`coalesce(${rxAsks.reportedAt}, ${now.toISOString()}::timestamptz)`, reportReason: sql`case when ${rxAsks.reportedAt} is null then ${reason}::text else ${rxAsks.reportReason} end` })
      .where(and(eq(rxAsks.id, id), eq(rxAsks.doctorId, doctorId), inArray(rxAsks.state, ['answer', 'notInNote'])))
      .returning({ reportedAt: rxAsks.reportedAt });
    return r?.reportedAt ?? null;
  }

  async reported(limit: number): Promise<StoredAsk[]> {
    const rows = await this.db.select().from(rxAsks).where(isNotNull(rxAsks.reportedAt)).orderBy(desc(rxAsks.reportedAt)).limit(limit);
    return rows.map(toAsk);
  }

  async openers(k: OpenersKey): Promise<string[] | null> {
    const [r] = await this.db.select({ suggestions: rxOpeners.suggestions }).from(rxOpeners).where(sameLine(k)).limit(1);
    return r ? (r.suggestions as string[]) : null;
  }

  async saveOpeners(k: OpenersKey, suggestions: string[]): Promise<void> {
    await this.db.insert(rxOpeners).values({ ...k, suggestions }).onConflictDoNothing();
    await this.db.delete(rxOpeners).where(and(eq(rxOpeners.topicSlug, k.topicSlug), lt(rxOpeners.topicVersion, k.topicVersion)));
  }
}

const sameLine = (k: OpenersKey) => and(eq(rxOpeners.topicSlug, k.topicSlug), eq(rxOpeners.topicVersion, k.topicVersion), eq(rxOpeners.blockId, k.blockId), eq(rxOpeners.part, k.part), eq(rxOpeners.segment, k.segment));

async function counted(db: Reader, doctorId: string, day: string, staleBefore: Date): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(rxAsks)
    .where(and(eq(rxAsks.doctorId, doctorId), eq(rxAsks.day, day), or(inArray(rxAsks.state, ['answer', 'notInNote']), and(eq(rxAsks.state, 'pending'), gt(rxAsks.createdAt, staleBefore)))));
  return Number(r?.n ?? 0);
}
