import { Inject, Injectable } from '@nestjs/common';
import type { InkFrame } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { highlights, inkChanges, inkItems, inkRevs, inkStrokes } from '@skillrx/db/schema/learning';
import { and, eq, exists, getTableColumns, inArray, isNull, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { type Dropped, INK_STROKES_STORED_MAX, type InkState, type StoredChange, type StoredItem, type StrokeHead } from '../domain/ink';
import type { Ink, InkNote, InkSend, InkSendResult } from './ink';
import { HIGHLIGHT_LOCK } from './highlights.repository';
import { makeInkRoom, sweepInk, type Tx } from './ink-compaction.repository';
import { LOCKS } from '../../../platform/locks';

/** Advisory lock namespace for one doctor's ink (taken after HIGHLIGHT_LOCK when both are needed). */
export const INK_LOCK = LOCKS.learningInk;

const { doctorId: _doctor, points: _points, ...headColumns } = getTableColumns(inkStrokes);
type HeadRow = Omit<typeof inkStrokes.$inferSelect, 'doctorId' | 'points'> & { cleared: boolean };
const toHead = (r: HeadRow): StrokeHead => ({ ...r, tool: r.tool as StrokeHead['tool'], colour: r.colour as StrokeHead['colour'], space: r.space as StrokeHead['space'], side: r.side as StrokeHead['side'] });
const toChange = ({ doctorId: _d, changedAt: _c, ...r }: typeof inkChanges.$inferSelect): StoredChange => ({ ...r, frame: r.frame as InkFrame | null, outcome: r.outcome as Dropped[] | null });
const toItem = (r: typeof inkItems.$inferSelect): StoredItem => ({ changeId: r.changeId, targetId: r.targetId, kind: r.kind as StoredItem['kind'], version: r.version, print: r.print });

@Injectable()
export class DrizzleInk implements Ink {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  rev(doctorId: string, topicSlug: string): Promise<number> {
    return revOf(this.db, doctorId, topicSlug);
  }

  /**
   * Read after `rev` (M1): a change that lands in between gives an older ETag on newer ink, which only costs a 200 next
   * time, never a stale copy kept behind a 304.
   */
  async note(doctorId: string, topicSlug: string): Promise<InkNote> {
    const hers = this.db
      .select({ one: sql`1` })
      .from(inkStrokes)
      .where(and(eq(inkStrokes.doctorId, inkItems.doctorId), eq(inkStrokes.id, inkItems.targetId), eq(inkStrokes.topicSlug, inkItems.topicSlug)));
    const [strokes, items] = await Promise.all([
      this.db
        .select({ ...headColumns, cleared: sql<boolean>`${inkStrokes.points} is null` })
        .from(inkStrokes)
        .where(and(eq(inkStrokes.doctorId, doctorId), eq(inkStrokes.topicSlug, topicSlug))),
      this.db
        .select()
        .from(inkItems)
        .where(and(eq(inkItems.doctorId, doctorId), eq(inkItems.topicSlug, topicSlug), inArray(inkItems.kind, ['erase', 'keep']), exists(hers))),
    ]);
    const ids = [...new Set([...strokes.map((s) => s.changeId), ...items.map((i) => i.changeId)])];
    const changes = ids.length ? await this.db.select().from(inkChanges).where(and(eq(inkChanges.doctorId, doctorId), inArray(inkChanges.id, ids))) : [];
    return { strokes: strokes.map(toHead), changes: new Map(changes.map((c) => [c.id, toChange(c)])), items: items.map(toItem) };
  }

  async points(doctorId: string, ids: readonly string[]): Promise<Map<string, string>> {
    if (!ids.length) return new Map();
    const rows = await this.db
      .select({ id: inkStrokes.id, points: inkStrokes.points })
      .from(inkStrokes)
      .where(and(eq(inkStrokes.doctorId, doctorId), inArray(inkStrokes.id, [...ids])));
    return new Map(rows.flatMap((r) => (r.points ? [[r.id, Buffer.from(r.points).toString('base64url')] as const] : [])));
  }

  async strokesOf(doctorId: string, ids: readonly string[]): Promise<Map<string, { topicSlug: string; block: string }>> {
    if (!ids.length) return new Map();
    const rows = await this.db
      .select({ id: inkStrokes.id, topicSlug: inkStrokes.topicSlug, block: inkStrokes.block })
      .from(inkStrokes)
      .where(and(eq(inkStrokes.doctorId, doctorId), inArray(inkStrokes.id, [...ids])));
    return new Map(rows.map((r) => [r.id, { topicSlug: r.topicSlug, block: r.block }]));
  }

  async change(doctorId: string, changeId: string): Promise<StoredChange | null> {
    const [r] = await this.db
      .select()
      .from(inkChanges)
      .where(and(eq(inkChanges.doctorId, doctorId), eq(inkChanges.id, changeId)))
      .limit(1);
    return r ? toChange(r) : null;
  }

  send(s: InkSend): Promise<InkSendResult> {
    const { doctorId, changeId, body, bodyHash, now } = s;
    return this.db.transaction(async (tx) => {
      // An eraser sweep over word marks takes her highlight lock first (the order account erasure takes them), so a
      // keep is judged either before the hide or after it, never across it (5b review M2).
      if (body.hide?.length) await tx.execute(sql`select pg_advisory_xact_lock(${HIGHLIGHT_LOCK}, hashtext(${doctorId}))`);
      await tx.execute(sql`select pg_advisory_xact_lock(${INK_LOCK}, hashtext(${doctorId}))`);
      const [held] = await tx
        .select()
        .from(inkChanges)
        .where(and(eq(inkChanges.doctorId, doctorId), eq(inkChanges.id, changeId)))
        .for('update');
      const row = held ? toChange(held) : null;
      if (row && (row.topicSlug !== body.topic || (bodyHash && row.bodyHash && row.bodyHash !== bodyHash))) return { kind: 'conflict' };
      if (row && body.step <= row.step) return { kind: 'stale', change: row, rev: await revOf(tx, doctorId, body.topic), gone: [] };
      const applied = body.applied !== false;
      let gone: Dropped[] = [];
      if (bodyHash && !row?.bodyHash) {
        await sweepInk(tx, doctorId, body.topic, now);
        let state = await this.state(tx, s);
        // Reaching the stored cap clears erased strokes' points first (N-H1), only for the strokes this change would
        // otherwise keep: judged once without the stored cap, so a stroke dropped for another reason takes no room (M2).
        const over = state.stored + s.judge({ ...state, stored: 0 }).add.length - INK_STROKES_STORED_MAX;
        if (await makeInkRoom(tx, doctorId, body.topic, over)) state = await this.state(tx, s);
        const judged = s.judge(state);
        if (judged.add.length) await tx.insert(inkStrokes).values(judged.add.map((a) => ({ ...a, doctorId, points: Buffer.from(a.points!, 'base64url') }))).onConflictDoNothing();
        if (judged.items.length) await tx.insert(inkItems).values(judged.items.map((i) => ({ ...i, doctorId, topicSlug: body.topic }))).onConflictDoNothing();
        const fields = { topicVersion: body.version ?? null, bodyHash, frame: body.frame ?? null, outcome: judged.dropped, applied, step: body.step, changedAt: now };
        await tx
          .insert(inkChanges)
          .values({ id: changeId, doctorId, topicSlug: body.topic, createdAt: now, ...fields })
          .onConflictDoUpdate({ target: [inkChanges.doctorId, inkChanges.id], set: fields });
      } else if (!row) {
        await tx.insert(inkChanges).values({ id: changeId, doctorId, topicSlug: body.topic, applied: false, step: body.step, createdAt: now, changedAt: now });
      } else {
        await tx
          .update(inkChanges)
          .set({ applied, step: body.step, changedAt: now })
          .where(and(eq(inkChanges.doctorId, doctorId), eq(inkChanges.id, changeId)));
        if (applied !== row.applied) gone = await this.cleared(tx, doctorId, changeId, applied);
      }
      const rev = await bump(tx, doctorId, body.topic);
      const [after] = await tx
        .select()
        .from(inkChanges)
        .where(and(eq(inkChanges.doctorId, doctorId), eq(inkChanges.id, changeId)));
      return { kind: 'done', change: toChange(after!), rev, gone };
    });
  }

  /** Where she is on the note, under the lock: what shows, what is stored, and which named ids are hers and where. */
  private async state(tx: Tx, s: InkSend): Promise<InkState> {
    const { doctorId, body } = s;
    const shows = sql`c.applied and not exists (select 1 from learning.ink_items i join learning.ink_changes e on e.doctor_id = i.doctor_id and e.id = i.change_id and e.applied
      where i.doctor_id = s.doctor_id and i.topic_slug = s.topic_slug and i.target_id = s.id and i.kind = 'erase')`;
    const [counts] = (await tx.execute(sql`select count(*)::int as stored, (count(*) filter (where ${shows}))::int as shown,
        coalesce(sum(s.point_count) filter (where ${shows}), 0)::int as points
      from learning.ink_strokes s left join learning.ink_changes c on c.doctor_id = s.doctor_id and c.id = s.change_id
      where s.doctor_id = ${doctorId} and s.topic_slug = ${body.topic} and s.points is not null`)) as unknown as [{ stored: number; shown: number; points: number }];
    const [waiting] = (await tx.execute(sql`select count(*)::int as pending from learning.ink_items i
      where i.doctor_id = ${doctorId} and i.topic_slug = ${body.topic} and i.kind in ('erase', 'hide')
        and not exists (select 1 from learning.ink_strokes s where s.doctor_id = i.doctor_id and s.id = i.target_id)
        and not exists (select 1 from learning.highlights h where h.doctor_id = i.doctor_id and h.id = i.target_id)`)) as unknown as [{ pending: number }];
    const added = (body.add ?? []).map((a) => a.id);
    const named = [...(body.erase ?? []), ...(body.keep ?? [])];
    const mine = added.length || named.length ? await tx.select({ id: inkStrokes.id, topicSlug: inkStrokes.topicSlug, block: inkStrokes.block }).from(inkStrokes).where(and(eq(inkStrokes.doctorId, doctorId), inArray(inkStrokes.id, [...added, ...named]))) : [];
    const marks = body.hide?.length ? await tx.select({ id: highlights.id, topicSlug: highlights.topicSlug }).from(highlights).where(and(eq(highlights.doctorId, doctorId), inArray(highlights.id, body.hide))) : [];
    const namedSet = new Set(named);
    return {
      shown: { strokes: counts?.shown ?? 0, points: counts?.points ?? 0 },
      stored: counts?.stored ?? 0,
      pending: waiting?.pending ?? 0,
      strokeIds: new Set(mine.map((m) => m.id)),
      noteOf: new Map([...mine.filter((m) => namedSet.has(m.id)), ...marks].map((m) => [m.id, m.topicSlug])),
      blockOf: new Map(mine.filter((m) => namedSet.has(m.id)).map((m) => [m.id, m.block])),
    };
  }

  /**
   * What an Undo or Redo of a change cannot bring back (N-M4): on a Redo, the strokes it added whose points were cleared
   * while it stood undone; on an Undo, the strokes it erased whose points were cleared, and the word marks it hid that
   * are no longer there.
   */
  private async cleared(tx: Tx, doctorId: string, changeId: string, redo: boolean): Promise<Dropped[]> {
    if (redo) {
      const added = await tx
        .select({ id: inkStrokes.id })
        .from(inkStrokes)
        .where(and(eq(inkStrokes.doctorId, doctorId), eq(inkStrokes.changeId, changeId), isNull(inkStrokes.points)));
      return added.map((r) => ({ id: r.id, why: 'gone' as const }));
    }
    const rows = await tx
      .select({ id: inkStrokes.id })
      .from(inkItems)
      .innerJoin(inkStrokes, and(eq(inkStrokes.doctorId, inkItems.doctorId), eq(inkStrokes.id, inkItems.targetId)))
      .where(and(eq(inkItems.doctorId, doctorId), eq(inkItems.changeId, changeId), eq(inkItems.kind, 'erase'), isNull(inkStrokes.points)));
    // A word mark the sweep hid that is no longer there (marked again on its place, which replaced it, or removed):
    // the Undo cannot bring it back (5b review M1).
    const marks = await tx
      .select({ id: inkItems.targetId })
      .from(inkItems)
      .where(and(eq(inkItems.doctorId, doctorId), eq(inkItems.changeId, changeId), eq(inkItems.kind, 'hide'), sql`not exists (select 1 from learning.highlights h where h.doctor_id = ${doctorId} and h.id = ${inkItems.targetId})`));
    return [...rows, ...marks].map((r) => ({ id: r.id, why: 'gone' as const }));
  }
}

const revOf = async (tx: Tx | DbHandle['db'], doctorId: string, topicSlug: string): Promise<number> =>
  (await tx.select({ rev: inkRevs.rev }).from(inkRevs).where(and(eq(inkRevs.doctorId, doctorId), eq(inkRevs.topicSlug, topicSlug))))[0]?.rev ?? 0;

async function bump(tx: Tx, doctorId: string, topicSlug: string): Promise<number> {
  const [r] = await tx
    .insert(inkRevs)
    .values({ doctorId, topicSlug, rev: 1 })
    .onConflictDoUpdate({ target: [inkRevs.doctorId, inkRevs.topicSlug], set: { rev: sql`${inkRevs.rev} + 1` } })
    .returning({ rev: inkRevs.rev });
  return r!.rev;
}
