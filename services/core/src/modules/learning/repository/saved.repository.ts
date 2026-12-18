import { Inject, Injectable } from '@nestjs/common';
import type { SavedKind, SavedLabelColour } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { savedItems, savedLabels } from '@skillrx/db/schema/learning';
import { and, asc, count, desc, eq, isNotNull, isNull, lt, ne, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ChangeResult, NewItem, NewLabelResult, RestoreItemResult, RestoreResult, Saved, SaveResult, StoredItem, StoredLabel } from './saved';
import { LOCKS } from '../../../platform/locks';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** Advisory lock namespace for one doctor's saved items and labels (the limits, and a label's use while it is deleted). */
export const SAVED_LOCK = LOCKS.learningSaved;
/** How long a removed item can still be brought back. The board's Undo lasts seconds; a day covers a send that waited offline. */
export const REMOVED_KEPT_MS = 24 * 60 * 60 * 1000;

/** Kind and colour were checked by the contract (and by check constraints) before they were written. */
const toItem = (r: typeof savedItems.$inferSelect): StoredItem => ({ ...r, kind: r.kind as SavedKind });
const toLabel = (r: typeof savedLabels.$inferSelect): StoredLabel => ({ ...r, colour: r.colour as SavedLabelColour });

const mine = (doctorId: string) => eq(savedLabels.doctorId, doctorId);
const inUse = (doctorId: string) => and(mine(doctorId), isNull(savedLabels.deletedAt));
/** The doctor's items that are not removed: what is listed, counted and changed. */
const kept = (doctorId: string) => and(eq(savedItems.doctorId, doctorId), isNull(savedItems.removedAt));
const removed = (doctorId: string) => and(eq(savedItems.doctorId, doctorId), isNotNull(savedItems.removedAt));

@Injectable()
export class DrizzleSaved implements Saved {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  /** One doctor's writes run one at a time: what is counted or checked is still true when the row is written. */
  private locked<T>(doctorId: string, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${SAVED_LOCK}, hashtext(${doctorId}))`);
      // Removed means removed: what was removed more than a day ago goes for good at the doctor's next write, an undo included.
      await tx.delete(savedItems).where(and(removed(doctorId), lt(savedItems.removedAt, new Date(Date.now() - REMOVED_KEPT_MS))));
      return work(tx);
    });
  }

  async items(doctorId: string): Promise<StoredItem[]> {
    const rows = await this.db.select().from(savedItems).where(kept(doctorId)).orderBy(desc(savedItems.createdAt), desc(savedItems.id));
    return rows.map(toItem);
  }

  async labels(doctorId: string): Promise<StoredLabel[]> {
    const rows = await this.db.select().from(savedLabels).where(inUse(doctorId)).orderBy(asc(savedLabels.createdAt), asc(savedLabels.id));
    return rows.map(toLabel);
  }

  save(item: NewItem, max: number, now: Date): Promise<SaveResult> {
    return this.locked(item.doctorId, async (tx): Promise<SaveResult> => {
      const sameAnchor = and(eq(savedItems.doctorId, item.doctorId), eq(savedItems.kind, item.kind), eq(savedItems.topicSlug, item.topicSlug), eq(savedItems.anchorId, item.anchorId));
      const [byId] = await tx.select().from(savedItems).where(eq(savedItems.id, item.id)).limit(1);
      if (byId && (byId.doctorId !== item.doctorId || byId.kind !== item.kind || byId.topicSlug !== item.topicSlug || byId.anchorId !== item.anchorId)) return { kind: 'conflict' };
      if (!(await labelUsable(tx, item.doctorId, item.labelId))) return { kind: 'label' };
      const [prior] = byId && !byId.removedAt ? [byId] : await tx.select().from(savedItems).where(and(sameAnchor, isNull(savedItems.removedAt))).limit(1);
      if (prior) {
        const { fromBlock, topicTitle, title, line, topicVersion } = item;
        const labelId = await labelAfter(tx, prior.labelId, item.labelId);
        const [row] = await tx.update(savedItems).set({ fromBlock, topicTitle, title, line, labelId, topicVersion, updatedAt: now }).where(eq(savedItems.id, prior.id)).returning();
        return { kind: 'saved', item: toItem(row!) };
      }
      if ((await itemsKept(tx, item.doctorId)) >= max) return { kind: 'limit' };
      // Saving again what was removed is a new save, at the top of the list: the removed row in its way goes for good.
      await tx.delete(savedItems).where(and(sameAnchor, isNotNull(savedItems.removedAt)));
      // The id is the app's: another doctor's same id written between the read and here (their lock, not ours) is a conflict.
      const [row] = await tx.insert(savedItems).values({ ...item, createdAt: now, updatedAt: now }).onConflictDoNothing({ target: savedItems.id }).returning();
      return row ? { kind: 'saved', item: toItem(row) } : { kind: 'conflict' };
    });
  }

  change(id: string, doctorId: string, patch: { labelId?: string | null; line?: string | null }, now: Date): Promise<ChangeResult> {
    return this.locked(doctorId, async (tx): Promise<ChangeResult> => {
      const own = and(eq(savedItems.id, id), kept(doctorId));
      const [prior] = await tx.select({ id: savedItems.id, labelId: savedItems.labelId }).from(savedItems).where(own).limit(1);
      if (!prior) return { kind: 'absent' };
      if (patch.labelId !== undefined && !(await labelUsable(tx, doctorId, patch.labelId))) return { kind: 'label' };
      const set = { ...(patch.labelId !== undefined ? { labelId: await labelAfter(tx, prior.labelId, patch.labelId) } : {}), ...(patch.line !== undefined ? { line: patch.line } : {}), updatedAt: now };
      const [row] = await tx.update(savedItems).set(set).where(own).returning();
      return { kind: 'changed', item: toItem(row!) };
    });
  }

  /** Under the lock too: a change or a save again of the same item never finds its row gone halfway. */
  remove(id: string, doctorId: string, now: Date): Promise<void> {
    return this.locked(doctorId, async (tx) => {
      const [item] = await tx.select({ id: savedItems.id }).from(savedItems).where(and(eq(savedItems.id, id), kept(doctorId))).limit(1);
      if (!item) return;
      // Only the last remove can be undone: the item removed before it goes for good.
      await tx.delete(savedItems).where(removed(doctorId));
      await tx.update(savedItems).set({ removedAt: now }).where(eq(savedItems.id, id));
    });
  }

  restore(id: string, doctorId: string, max: number): Promise<RestoreItemResult> {
    return this.locked(doctorId, async (tx): Promise<RestoreItemResult> => {
      const [item] = await tx.select().from(savedItems).where(and(eq(savedItems.id, id), eq(savedItems.doctorId, doctorId))).limit(1);
      if (!item) return { kind: 'absent' };
      if (!item.removedAt) return { kind: 'restored', item: toItem(item) };
      if ((await itemsKept(tx, doctorId)) >= max) return { kind: 'limit' };
      const [row] = await tx.update(savedItems).set({ removedAt: null }).where(eq(savedItems.id, id)).returning();
      return { kind: 'restored', item: toItem(row!) };
    });
  }

  newLabel(label: Pick<StoredLabel, 'id' | 'doctorId' | 'name' | 'colour'>, max: number, now: Date): Promise<NewLabelResult> {
    return this.locked(label.doctorId, async (tx): Promise<NewLabelResult> => {
      const [prior] = await tx.select().from(savedLabels).where(eq(savedLabels.id, label.id)).limit(1);
      if (prior) return prior.doctorId === label.doctorId && !prior.deletedAt ? { kind: 'label', label: toLabel(prior) } : { kind: 'conflict' };
      if ((await labelsInUse(tx, label.doctorId)) >= max) return { kind: 'limit' };
      const [row] = await tx.insert(savedLabels).values({ ...label, createdAt: now }).onConflictDoNothing({ target: savedLabels.id }).returning();
      return row ? { kind: 'label', label: toLabel(row) } : { kind: 'conflict' };
    });
  }

  async changeLabel(id: string, doctorId: string, patch: { name?: string; colour?: SavedLabelColour }): Promise<StoredLabel | null> {
    const set = { ...(patch.name !== undefined ? { name: patch.name } : {}), ...(patch.colour !== undefined ? { colour: patch.colour } : {}) };
    const [row] = await this.db.update(savedLabels).set(set).where(and(eq(savedLabels.id, id), inUse(doctorId))).returning();
    return row ? toLabel(row) : null;
  }

  deleteLabel(id: string, doctorId: string, now: Date): Promise<void> {
    return this.locked(doctorId, async (tx) => {
      const [label] = await tx.select({ id: savedLabels.id }).from(savedLabels).where(and(eq(savedLabels.id, id), inUse(doctorId))).limit(1);
      if (!label) return;
      // Only the last delete can be undone: the label deleted before it goes for good, and the foreign key clears it from its items.
      await tx.delete(savedLabels).where(and(mine(doctorId), isNotNull(savedLabels.deletedAt), ne(savedLabels.id, id)));
      await tx.update(savedLabels).set({ deletedAt: now }).where(eq(savedLabels.id, id));
    });
  }

  restoreLabel(id: string, doctorId: string, max: number): Promise<RestoreResult> {
    return this.locked(doctorId, async (tx): Promise<RestoreResult> => {
      const [label] = await tx.select().from(savedLabels).where(and(eq(savedLabels.id, id), mine(doctorId))).limit(1);
      if (!label) return { kind: 'absent' };
      if (!label.deletedAt) return { kind: 'label', label: toLabel(label) };
      if ((await labelsInUse(tx, doctorId)) >= max) return { kind: 'limit' };
      const [row] = await tx.update(savedLabels).set({ deletedAt: null }).where(eq(savedLabels.id, id)).returning();
      return { kind: 'label', label: toLabel(row!) };
    });
  }
}

async function itemsKept(tx: Tx, doctorId: string): Promise<number> {
  const [r] = await tx.select({ n: count() }).from(savedItems).where(kept(doctorId));
  return Number(r?.n ?? 0);
}

async function labelsInUse(tx: Tx, doctorId: string): Promise<number> {
  const [r] = await tx.select({ n: count() }).from(savedLabels).where(inUse(doctorId));
  return Number(r?.n ?? 0);
}

/** No label, or the caller's own label in use. */
async function labelUsable(tx: Tx, doctorId: string, labelId: string | null): Promise<boolean> {
  if (labelId === null) return true;
  const [r] = await tx.select({ id: savedLabels.id }).from(savedLabels).where(and(eq(savedLabels.id, labelId), inUse(doctorId))).limit(1);
  return !!r;
}

/**
 * The label an item carries after a write. "No label" sent for an item whose label is deleted keeps that label
 * underneath: the doctor saw it as unlabelled already and cannot have meant to drop it, and an undo of the delete
 * brings it back. (A stored label is either in use or the one deleted label: one removed for good is cleared by the
 * foreign key.)
 */
async function labelAfter(tx: Tx, stored: string | null, sent: string | null): Promise<string | null> {
  if (sent !== null || stored === null) return sent;
  const [deleted] = await tx.select({ id: savedLabels.id }).from(savedLabels).where(and(eq(savedLabels.id, stored), isNotNull(savedLabels.deletedAt))).limit(1);
  return deleted ? stored : null;
}
