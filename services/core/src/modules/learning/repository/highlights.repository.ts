import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { highlightBatches, highlights } from '@skillrx/db/schema/learning';
import { and, asc, eq, inArray, lt, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { judge, type MarkOutcome, outcomeOf, type StoredHighlight } from '../domain/highlights';
import type { Highlights, KeepResult, NewBatch, StoredBatch } from './highlights';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** Advisory lock namespace for one doctor's highlights and the calls that kept them. */
export const HIGHLIGHT_LOCK = 2401;
/** How long a call's record is kept: long past any retry of it, or of its Undo. */
export const BATCH_KEPT_MS = 30 * 24 * 60 * 60 * 1000;

/** The origin was checked by the contract (and by a check constraint) before it was written. */
const toHighlight = ({ rangeStart, rangeEnd, ...r }: typeof highlights.$inferSelect): StoredHighlight => ({
  ...r,
  origin: r.origin as StoredHighlight['origin'],
  range: rangeStart !== null && rangeEnd !== null ? [rangeStart, rangeEnd] : null,
});
const toBatch = (r: typeof highlightBatches.$inferSelect): StoredBatch => ({ ...r, outcome: r.outcome as MarkOutcome[] | null });

const inNote = (doctorId: string, topicSlug: string) => and(eq(highlights.doctorId, doctorId), eq(highlights.topicSlug, topicSlug));
const inOrder = [asc(highlights.createdAt), asc(highlights.n), asc(highlights.id)] as const;

@Injectable()
export class DrizzleHighlights implements Highlights {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  /** One doctor's writes run one at a time. Records of calls made over a month ago go first: nothing sends them again. */
  private locked<T>(doctorId: string, now: Date, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${HIGHLIGHT_LOCK}, hashtext(${doctorId}))`);
      await tx.delete(highlightBatches).where(and(eq(highlightBatches.doctorId, doctorId), lt(highlightBatches.createdAt, new Date(now.getTime() - BATCH_KEPT_MS))));
      return work(tx);
    });
  }

  async list(doctorId: string, topicSlug: string): Promise<StoredHighlight[]> {
    const rows = await this.db
      .select()
      .from(highlights)
      .where(inNote(doctorId, topicSlug))
      .orderBy(...inOrder);
    return rows.map(toHighlight);
  }

  async byIds(doctorId: string, ids: readonly string[]): Promise<StoredHighlight[]> {
    if (!ids.length) return [];
    const rows = await this.db
      .select()
      .from(highlights)
      .where(and(eq(highlights.doctorId, doctorId), inArray(highlights.id, [...ids])));
    return rows.map(toHighlight);
  }

  async batch(id: string): Promise<StoredBatch | null> {
    const [row] = await this.db.select().from(highlightBatches).where(eq(highlightBatches.id, id)).limit(1);
    return row ? toBatch(row) : null;
  }

  keep(b: NewBatch, now: Date): Promise<KeepResult> {
    return this.locked(b.doctorId, now, async (tx): Promise<KeepResult> => {
      const [prior] = await tx.select().from(highlightBatches).where(eq(highlightBatches.id, b.id)).limit(1);
      if (prior) return { kind: 'existing', batch: toBatch(prior) };
      const existing = (await tx.select().from(highlights).where(inNote(b.doctorId, b.topicSlug))).map(toHighlight);
      const room = b.max - existing.filter((h) => !b.unfit.has(h.id)).length;
      const judged = b.now ? judge(b.marks, b.now, existing, room) : b.marks.map((m) => ({ n: m.n, reason: 'noteChanged' as const }));
      const adds = judged.flatMap((j) => ('add' in j ? [j.add] : []));
      const replaced = adds.flatMap((a) => (a.replaces ? [a.replaces] : []));
      if (replaced.length) await tx.delete(highlights).where(and(eq(highlights.doctorId, b.doctorId), inArray(highlights.id, replaced)));
      const values = adds.map((a) => ({
        doctorId: b.doctorId,
        batchId: b.id,
        n: a.n,
        topicSlug: b.topicSlug,
        topicVersion: b.topicVersion,
        block: a.place.block,
        part: a.place.part,
        cell: a.place.cell,
        rangeStart: a.place.range?.[0] ?? null,
        rangeEnd: a.place.range?.[1] ?? null,
        print: a.print,
        origin: b.origin,
        askId: b.askId,
        label: a.label,
        createdAt: now,
      }));
      const added = values.length ? (await tx.insert(highlights).values(values).returning()).map(toHighlight) : [];
      const outcome = outcomeOf(judged, new Map(added.map((h) => [h.n, h.id])));
      // The id is the app's: another doctor's same id written between the read and here (their lock, not ours) is a
      // conflict, and the highlights written above go with the transaction.
      const [written] = await tx.insert(highlightBatches).values({ id: b.id, doctorId: b.doctorId, topicSlug: b.topicSlug, bodyHash: b.bodyHash, outcome, createdAt: now }).onConflictDoNothing({ target: highlightBatches.id }).returning({ id: highlightBatches.id });
      if (!written) throw new ClashingBatch();
      const already = new Set(outcome.filter((o) => o.already && o.id).map((o) => o.id!));
      return { kind: 'kept', outcome, rows: [...added, ...existing.filter((h) => already.has(h.id))] };
    }).catch((e: unknown): KeepResult => {
      if (e instanceof ClashingBatch) return { kind: 'conflict' };
      throw e;
    });
  }

  undo(batchId: string, doctorId: string, now: Date): Promise<number> {
    return this.locked(doctorId, now, async (tx) => {
      const [prior] = await tx.select().from(highlightBatches).where(eq(highlightBatches.id, batchId)).limit(1);
      if (!prior) {
        await tx.insert(highlightBatches).values({ id: batchId, doctorId, createdAt: now, undoneAt: now }).onConflictDoNothing({ target: highlightBatches.id });
        return 0;
      }
      if (prior.doctorId !== doctorId) return 0;
      const gone = await tx.delete(highlights).where(and(eq(highlights.doctorId, doctorId), eq(highlights.batchId, batchId))).returning({ id: highlights.id });
      if (!prior.undoneAt) await tx.update(highlightBatches).set({ undoneAt: now }).where(eq(highlightBatches.id, batchId));
      return gone.length;
    });
  }

  async remove(id: string, doctorId: string): Promise<number> {
    const gone = await this.db.delete(highlights).where(and(eq(highlights.id, id), eq(highlights.doctorId, doctorId))).returning({ id: highlights.id });
    return gone.length;
  }
}

/** Thrown inside the keep's transaction so that what it wrote is rolled back. */
class ClashingBatch extends Error {}
