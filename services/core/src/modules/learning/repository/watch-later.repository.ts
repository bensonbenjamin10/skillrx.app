import { Inject, Injectable } from '@nestjs/common';
import type { WatchLaterKind, WatchLaterSource, WatchLaterState } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { watchLater, watchLaterSpent } from '@skillrx/db/schema/learning';
import { and, count, eq, inArray, isNull, lt, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { LOCKS } from '../../../platform/locks';
import { addedRow, type AddAsk, decideAdd, decideUndo, type MediaFacts, type SpentAdd, type StoredWatch } from '../domain/watch-later';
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
/** How long an add id that changed nothing or was replaced is kept (undone ids are kept: an Undo is final). */
export const SPENT_KEPT_MS = 30 * 24 * 60 * 60 * 1000;

const at = (doctorId: string, topicSlug: string, blockId: string) =>
  and(eq(watchLater.doctorId, doctorId), eq(watchLater.topicSlug, topicSlug), eq(watchLater.blockId, blockId));

@Injectable()
export class DrizzleWatchLater implements WatchLater {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  private locked<T>(doctorId: string, now: Date, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${WATCH_LATER_LOCK}, hashtext(${doctorId}))`);
      const old = new Date(now.getTime() - SPENT_KEPT_MS);
      await tx.delete(watchLaterSpent).where(and(eq(watchLaterSpent.doctorId, doctorId), isNull(watchLaterSpent.undoneAt), lt(watchLaterSpent.at, old)));
      return work(tx);
    });
  }

  /** Keeps an add id as spent (undone when `undone`); an id kept already only gains its Undo. */
  private async spend(tx: Tx, ask: Omit<AddAsk, 'source'>, now: Date, undone: boolean): Promise<void> {
    const { addId, doctorId, topicSlug, blockId } = ask;
    const write = tx.insert(watchLaterSpent).values({ addId, doctorId, topicSlug, blockId, at: now, undoneAt: undone ? now : null });
    if (undone) await write.onConflictDoUpdate({ target: watchLaterSpent.addId, set: { undoneAt: now }, setWhere: and(eq(watchLaterSpent.doctorId, doctorId), isNull(watchLaterSpent.undoneAt)) });
    else await write.onConflictDoNothing({ target: watchLaterSpent.addId });
  }

  async byAddId(addId: string): Promise<StoredWatch | null> {
    const [r] = await this.db.select().from(watchLater).where(eq(watchLater.addId, addId)).limit(1);
    return r ? toWatch(r) : null;
  }

  async spent(addId: string): Promise<SpentAdd | null> {
    const [r] = await this.db.select().from(watchLaterSpent).where(eq(watchLaterSpent.addId, addId)).limit(1);
    return r ?? null;
  }

  async inNote(doctorId: string, topicSlug: string): Promise<StoredWatch[]> {
    const rows = await this.db.select().from(watchLater).where(and(eq(watchLater.doctorId, doctorId), eq(watchLater.topicSlug, topicSlug)));
    return rows.map(toWatch);
  }

  add(ask: AddAsk, media: MediaFacts, version: number, max: number, now: Date): Promise<AddResult> {
    return this.locked(ask.doctorId, now, async (tx): Promise<AddResult> => {
      const [byId] = await tx.select().from(watchLater).where(eq(watchLater.addId, ask.addId)).limit(1);
      const [spent] = await tx.select().from(watchLaterSpent).where(eq(watchLaterSpent.addId, ask.addId)).limit(1);
      const [here] = await tx.select().from(watchLater).where(at(ask.doctorId, ask.topicSlug, ask.blockId)).limit(1);
      const before = here ? toWatch(here) : null;
      switch (decideAdd(byId ? toWatch(byId) : null, spent ?? null, before, ask, media)) {
        case 'conflict':
          return { kind: 'conflict' };
        case 'replay':
          // Undone since (its Undo keeps the id spent): the add no longer stands, so it says it did not add (review L2).
          return { kind: 'done', row: toWatch(byId!), added: !spent?.undoneAt };
        case 'spent':
          return { kind: 'spent', row: before };
        case 'already':
          await this.spend(tx, ask, now, false);
          return { kind: 'done', row: before!, added: false };
        case 'put': {
          const [n] = await tx.select({ n: count() }).from(watchLater).where(and(eq(watchLater.doctorId, ask.doctorId), eq(watchLater.state, 'waiting')));
          // A waiting item of another video (a republish changed the block) is replaced, so it does not count twice.
          const replacing = before?.state === 'waiting' ? 1 : 0;
          if (Number(n?.n ?? 0) - replacing >= max) return { kind: 'limit' };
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
          if (!row) return { kind: 'conflict' };
          // The add this one replaced on the row stays spent: a late send again of it never puts the item back (M1).
          if (before) await this.spend(tx, { ...ask, addId: before.addId }, now, false);
          return { kind: 'done', row: toWatch(row), added: true };
        }
      }
    });
  }

  undo(ask: Omit<AddAsk, 'source'>, now: Date): Promise<boolean> {
    return this.locked(ask.doctorId, now, async (tx) => {
      const [byId] = await tx.select().from(watchLater).where(eq(watchLater.addId, ask.addId)).limit(1);
      const [spent] = await tx.select().from(watchLaterSpent).where(eq(watchLaterSpent.addId, ask.addId)).limit(1);
      const step = decideUndo(byId ? toWatch(byId) : null, spent ?? null, ask, now);
      if (step.kind === 'none') return false;
      if (step.kind === 'back') {
        await tx.update(watchLater).set({ state: step.state, stateAt: step.at, priorState: null, priorAt: null }).where(and(at(ask.doctorId, ask.topicSlug, ask.blockId), eq(watchLater.addId, ask.addId)));
      }
      // Kept as undone whatever the row holds later: a late or retried send of this add never writes (M1).
      await this.spend(tx, ask, now, true);
      return true;
    });
  }

  watched(doctorId: string, topicSlug: string, blockId: string, now: Date): Promise<StoredWatch | null> {
    return this.locked(doctorId, now, async (tx) => {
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
    return this.locked(doctorId, now, async (tx) => {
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
