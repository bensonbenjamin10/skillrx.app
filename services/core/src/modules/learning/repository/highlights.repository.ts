import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { highlightBatches, highlights } from '@skillrx/db/schema/learning';
import { and, asc, eq, getTableColumns, inArray, isNull, lt, ne, not, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { judge, type Look, type MarkOutcome, outcomeOf, type StoredHighlight } from '../domain/highlights';
import type { Highlights, KeepResult, NewBatch, StoredBatch } from './highlights';
import { LOCKS } from '../../../platform/locks';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** Advisory lock namespace for one doctor's highlights and the calls that kept them. */
export const HIGHLIGHT_LOCK = LOCKS.learningHighlights;
/** How long the record of a call that was not undone is kept: long past any retry of it. */
export const BATCH_KEPT_MS = 30 * 24 * 60 * 60 * 1000;

/** The origin, style and colour were checked by the contract (and by check constraints) before they were written. */
const toHighlight = ({ rangeStart, rangeEnd, ...r }: typeof highlights.$inferSelect): StoredHighlight => ({
  ...r,
  origin: r.origin as StoredHighlight['origin'],
  style: r.style as StoredHighlight['style'],
  colour: r.colour as StoredHighlight['colour'],
  range: rangeStart !== null && rangeEnd !== null ? [rangeStart, rangeEnd] : null,
});
const toBatch = (r: typeof highlightBatches.$inferSelect): StoredBatch => ({ ...r, outcome: r.outcome as MarkOutcome[] | null });

const inNote = (doctorId: string, topicSlug: string) => and(eq(highlights.doctorId, doctorId), eq(highlights.topicSlug, topicSlug));
/**
 * A highlight hidden by her eraser (R1-24b part 5b, N-H3): an applied ink change on its note names it in a `hide` item.
 * Not drawn, not listed, not counted against the note's limit; a mark on its place replaces it. The ink tables are
 * this context's own; an Undo of the sweep brings it back.
 */
const hiddenByInk = sql`exists (select 1 from learning.ink_items i join learning.ink_changes c on c.doctor_id = i.doctor_id and c.id = i.change_id and c.applied
  where i.doctor_id = learning.highlights.doctor_id and i.topic_slug = learning.highlights.topic_slug and i.target_id = learning.highlights.id and i.kind = 'hide')`;
const shown = not(hiddenByInk);
const inOrder = [asc(highlights.createdAt), asc(highlights.n), asc(highlights.id)] as const;

@Injectable()
export class DrizzleHighlights implements Highlights {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  /**
   * One doctor's writes run one at a time. Their records of calls made over a month ago go first, except a call that
   * was undone: that record is what keeps an Undo final, however late the call is sent again.
   */
  private locked<T>(doctorId: string, now: Date, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${HIGHLIGHT_LOCK}, hashtext(${doctorId}))`);
      await tx.delete(highlightBatches).where(and(eq(highlightBatches.doctorId, doctorId), isNull(highlightBatches.undoneAt), lt(highlightBatches.createdAt, new Date(now.getTime() - BATCH_KEPT_MS))));
      return work(tx);
    });
  }

  async list(doctorId: string, topicSlug: string): Promise<StoredHighlight[]> {
    const rows = await this.db
      .select()
      .from(highlights)
      .where(and(inNote(doctorId, topicSlug), shown))
      .orderBy(...inOrder);
    return rows.map(toHighlight);
  }

  async byIds(doctorId: string, ids: readonly string[]): Promise<StoredHighlight[]> {
    if (!ids.length) return [];
    const rows = await this.db
      .select()
      .from(highlights)
      .where(and(eq(highlights.doctorId, doctorId), inArray(highlights.id, [...ids]), shown));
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
      const read = await tx.select({ ...getTableColumns(highlights), hidden: hiddenByInk.mapWith(Boolean) }).from(highlights).where(inNote(b.doctorId, b.topicSlug));
      const existing = read.map(({ hidden: _, ...r }) => toHighlight(r));
      // Hidden by her eraser: not counted, and a mark on its place replaces it (N-H3, N-M5).
      const hidden = new Set(read.filter((r) => r.hidden).map((r) => r.id));
      const counted = existing.filter((h) => !hidden.has(h.id));
      // Near the limit, what no longer fits must be known first (it is not counted): the caller asks content and comes back.
      if (b.now && !b.unfit && counted.length + b.marks.length > b.max) return { kind: 'near' };
      // The call's record first. The id is the app's: another doctor writing the same id at this moment (their lock,
      // not ours) holds us here until they are done, and then nothing is inserted and nothing else is written.
      const [mine] = await tx.insert(highlightBatches).values({ id: b.id, doctorId: b.doctorId, topicSlug: b.topicSlug, bodyHash: b.bodyHash, outcome: [], createdAt: now }).onConflictDoNothing({ target: highlightBatches.id }).returning({ id: highlightBatches.id });
      if (!mine) return { kind: 'conflict' };
      const room = b.max - counted.filter((h) => !b.unfit?.has(h.id)).length;
      // The app's ids already used, by anyone (R1-24a): such a mark is not written under another highlight's id.
      const asked = b.marks.flatMap((m) => (m.id ? [m.id] : []));
      const taken = new Set(asked.length ? (await tx.select({ id: highlights.id }).from(highlights).where(inArray(highlights.id, asked))).map((r) => r.id) : []);
      const judged = b.now ? judge(b.marks, b.now, existing, room, taken, hidden) : b.marks.map((m) => ({ n: m.n, reason: 'noteChanged' as const }));
      const adds = judged.flatMap((j) => ('add' in j ? [j.add] : []));
      const replaced = adds.flatMap((a) => (a.replaces ? [a.replaces] : []));
      if (replaced.length) await tx.delete(highlights).where(and(eq(highlights.doctorId, b.doctorId), inArray(highlights.id, replaced)));
      for (const j of judged) if ('restyle' in j && j.restyle) await tx.update(highlights).set(j.restyle.to).where(and(eq(highlights.id, j.already), eq(highlights.doctorId, b.doctorId)));
      const values = adds.map((a) => ({
        ...(a.id ? { id: a.id } : {}),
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
        ...a.look,
        createdAt: now,
      }));
      // Another doctor's highlight taking one of these ids at this moment (their lock, not ours): that mark is not written.
      const added = values.length ? (await tx.insert(highlights).values(values).onConflictDoNothing({ target: highlights.id }).returning()).map(toHighlight) : [];
      const outcome = outcomeOf(judged, new Map(added.map((h) => [h.n, h.id])));
      await tx.update(highlightBatches).set({ outcome }).where(eq(highlightBatches.id, b.id));
      const already = new Set(outcome.filter((o) => o.already && o.id).map((o) => o.id!));
      const restyled = new Map(judged.flatMap((j) => ('restyle' in j && j.restyle ? [[j.already, j.restyle.to] as const] : [])));
      return { kind: 'kept', outcome, rows: [...added, ...existing.filter((h) => already.has(h.id)).map((h) => ({ ...h, ...restyled.get(h.id) }))] };
    });
  }

  undo(batchId: string, doctorId: string, now: Date): Promise<{ removed: number; restored: number }> {
    return this.locked(doctorId, now, async (tx) => {
      const [prior] = await tx.select().from(highlightBatches).where(eq(highlightBatches.id, batchId)).limit(1);
      if (!prior) {
        await tx.insert(highlightBatches).values({ id: batchId, doctorId, createdAt: now, undoneAt: now }).onConflictDoNothing({ target: highlightBatches.id });
        return { removed: 0, restored: 0 };
      }
      if (prior.doctorId !== doctorId) return { removed: 0, restored: 0 };
      const gone = await tx.delete(highlights).where(and(eq(highlights.doctorId, doctorId), eq(highlights.batchId, batchId))).returning({ id: highlights.id });
      // Those it restyled take their old look back (once: an undone call is not undone again), only where the row
      // still has the look this call gave it: a later call's restyle is never overwritten (review M2).
      let restored = 0;
      if (!prior.undoneAt)
        for (const o of (prior.outcome as MarkOutcome[] | null) ?? [])
          if (o.was && o.to && o.id) {
            const back = await tx
              .update(highlights)
              .set(o.was)
              .where(and(eq(highlights.id, o.id), eq(highlights.doctorId, doctorId), eq(highlights.style, o.to.style), eq(highlights.colour, o.to.colour)))
              .returning({ id: highlights.id });
            restored += back.length;
            // A later call restyled it since: this call's look is taken out of that call's chain, so undoing the later
            // one goes back to what was there before both (review M2).
            if (!back.length) await this.splice(tx, doctorId, batchId, o.id, o.to, o.was);
          }
      if (!prior.undoneAt) await tx.update(highlightBatches).set({ undoneAt: now }).where(eq(highlightBatches.id, batchId));
      return { removed: gone.length, restored };
    });
  }

  /** The calls of the doctor's still standing that restyled `id` from `to`: they now restyled it from `was`. */
  private async splice(tx: Tx, doctorId: string, undone: string, id: string, to: Look, was: Look): Promise<void> {
    const later = await tx
      .select({ id: highlightBatches.id, outcome: highlightBatches.outcome })
      .from(highlightBatches)
      .where(and(eq(highlightBatches.doctorId, doctorId), isNull(highlightBatches.undoneAt), ne(highlightBatches.id, undone), sql`${highlightBatches.outcome} @> ${JSON.stringify([{ id }])}::jsonb`));
    for (const b of later) {
      const outcome = (b.outcome as MarkOutcome[]).map((o) => (o.id === id && o.was && o.was.style === to.style && o.was.colour === to.colour ? { ...o, was } : o));
      await tx.update(highlightBatches).set({ outcome }).where(eq(highlightBatches.id, b.id));
    }
  }

  /** Under the lock too: a keep that found this highlight "already there" never answers with one that has just gone. */
  remove(id: string, doctorId: string, now: Date): Promise<number> {
    return this.locked(doctorId, now, async (tx) => {
      const gone = await tx.delete(highlights).where(and(eq(highlights.id, id), eq(highlights.doctorId, doctorId))).returning({ id: highlights.id });
      return gone.length;
    });
  }
}
