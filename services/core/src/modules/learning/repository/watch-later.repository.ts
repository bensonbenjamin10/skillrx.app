import { Inject, Injectable } from '@nestjs/common';
import type { WatchLaterKind, WatchLaterSource, WatchLaterState } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { watchLater } from '@skillrx/db/schema/learning';
import { and, count, eq, inArray, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { LOCKS } from '../../../platform/locks';
import { addedRow, type AddAsk, decideAdd, decideUndo, type MediaFacts, type StoredWatch } from '../domain/watch-later';
import type { AddResult, WatchLater } from './watch-later';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
type Row = typeof watchLater.$inferSelect;

/** Advisory lock namespace for one doctor's Watch later (the limit, and an add and its Undo). */
export const WATCH_LATER_LOCK = LOCKS.learningWatchLater;

/** Kind, source and states were checked by the contract and by check constraints before they were written. */
const toWatch = (r: Row): StoredWatch => ({
  ...r,
  kind: r.kind as WatchLaterKind,
  source: r.source as WatchLaterSource,
  state: r.state as WatchLaterState,
  priorState: r.priorState as StoredWatch['priorState'],
});
const at = (doctorId: string, topicSlug: string, blockId: string) =>
  and(eq(watchLater.doctorId, doctorId), eq(watchLater.topicSlug, topicSlug), eq(watchLater.blockId, blockId));

@Injectable()
export class DrizzleWatchLater implements WatchLater {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  private locked<T>(doctorId: string, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${WATCH_LATER_LOCK}, hashtext(${doctorId}))`);
      return work(tx);
    });
  }

  async byAddId(addId: string): Promise<StoredWatch | null> {
    const [r] = await this.db.select().from(watchLater).where(eq(watchLater.addId, addId)).limit(1);
    return r ? toWatch(r) : null;
  }

  async inNote(doctorId: string, topicSlug: string): Promise<StoredWatch[]> {
    const rows = await this.db.select().from(watchLater).where(and(eq(watchLater.doctorId, doctorId), eq(watchLater.topicSlug, topicSlug)));
    return rows.map(toWatch);
  }

  add(ask: AddAsk, media: MediaFacts, version: number, max: number, now: Date): Promise<AddResult> {
    return this.locked(ask.doctorId, async (tx): Promise<AddResult> => {
      const [byId] = await tx.select().from(watchLater).where(eq(watchLater.addId, ask.addId)).limit(1);
      const [here] = await tx.select().from(watchLater).where(at(ask.doctorId, ask.topicSlug, ask.blockId)).limit(1);
      const before = here ? toWatch(here) : null;
      switch (decideAdd(byId ? toWatch(byId) : null, before, ask)) {
        case 'conflict':
          return { kind: 'conflict' };
        case 'replay':
          return { kind: 'done', row: toWatch(byId!), added: true };
        case 'already':
          return { kind: 'done', row: before!, added: false };
        case 'put': {
          const [n] = await tx.select({ n: count() }).from(watchLater).where(and(eq(watchLater.doctorId, ask.doctorId), eq(watchLater.state, 'waiting')));
          if (Number(n?.n ?? 0) >= max) return { kind: 'limit' };
          const { doctorId, topicSlug, blockId, ...set } = addedRow(ask, media, version, before, now);
          // The id is the app's: another doctor's same id written between the read and here (their lock, not ours) is a
          // conflict. The write is its own savepoint, so that refusal leaves this transaction usable.
          const [row] = await tx
            .transaction((sp) =>
              sp
                .insert(watchLater)
                .values({ doctorId, topicSlug, blockId, ...set })
                .onConflictDoUpdate({ target: [watchLater.doctorId, watchLater.topicSlug, watchLater.blockId], set })
                .returning(),
            )
            .catch((e: unknown) => {
              if (isUniqueViolation(e)) return [];
              throw e;
            });
          return row ? { kind: 'done', row: toWatch(row), added: true } : { kind: 'conflict' };
        }
      }
    });
  }

  undo(doctorId: string, topicSlug: string, blockId: string, addId: string, before: { media: MediaFacts; version: number } | null, now: Date): Promise<boolean> {
    return this.locked(doctorId, async (tx) => {
      const [here] = await tx.select().from(watchLater).where(at(doctorId, topicSlug, blockId)).limit(1);
      const step = decideUndo(here ? toWatch(here) : null, addId, now);
      if (step.kind === 'none') return false;
      if (step.kind === 'back') {
        await tx.update(watchLater).set({ state: step.state, stateAt: step.at, priorState: null, priorAt: null }).where(and(at(doctorId, topicSlug, blockId), eq(watchLater.addId, addId)));
        return true;
      }
      if (!before) return false;
      const row = addedRow({ doctorId, topicSlug, blockId, addId, source: 'listen' }, before.media, before.version, null, now);
      const kept = await tx
        .insert(watchLater)
        .values({ ...row, state: 'undone' })
        .onConflictDoNothing()
        .returning({ addId: watchLater.addId });
      return kept.length > 0;
    });
  }

  watched(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<StoredWatch | null> {
    return this.locked(doctorId, async (tx) => {
      const [r] = await tx
        .update(watchLater)
        .set({ state: 'watched', stateAt: now, priorState: null, priorAt: null })
        .where(and(at(doctorId, topicSlug, blockId), eq(watchLater.state, 'waiting')))
        .returning();
      if (r) return toWatch(r);
      const [same] = await tx.select().from(watchLater).where(and(at(doctorId, topicSlug, blockId), eq(watchLater.state, 'watched'))).limit(1);
      return same ? toWatch(same) : null;
    });
  }

  remove(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<void> {
    return this.locked(doctorId, async (tx) => {
      await tx
        .update(watchLater)
        .set({ state: 'removed', stateAt: now, priorState: null, priorAt: null })
        .where(and(at(doctorId, topicSlug, blockId), inArray(watchLater.state, ['waiting', 'watched'])));
    });
  }
}

/** Postgres unique_violation (23505), from postgres.js directly or wrapped by drizzle. */
function isUniqueViolation(e: unknown): boolean {
  const c = e as { code?: string; cause?: { code?: string } } | null;
  return c?.code === '23505' || c?.cause?.code === '23505';
}
