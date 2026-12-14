import { Inject, Injectable } from '@nestjs/common';
import type { InkFrame } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { highlights, inkChanges, inkItems, inkRevs, inkStrokes } from '@skillrx/db/schema/learning';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { Dropped, InkState, StoredChange, StoredItem, StoredStroke } from '../domain/ink';
import type { Ink, InkNote, InkSend, InkSendResult } from './ink';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** Advisory lock namespace for one doctor's ink (taken after HIGHLIGHT_LOCK when both are needed). */
export const INK_LOCK = 2402;

const toStroke = ({ doctorId: _d, points, ...r }: typeof inkStrokes.$inferSelect): StoredStroke => ({
  ...r,
  tool: r.tool as StoredStroke['tool'],
  colour: r.colour as StoredStroke['colour'],
  space: r.space as StoredStroke['space'],
  points: points ? Buffer.from(points).toString('base64url') : null,
});
const toChange = ({ doctorId: _d, changedAt: _c, ...r }: typeof inkChanges.$inferSelect): StoredChange => ({ ...r, frame: r.frame as InkFrame | null, outcome: r.outcome as Dropped[] | null });
const toItem = (r: typeof inkItems.$inferSelect): StoredItem => ({ changeId: r.changeId, targetId: r.targetId, kind: r.kind as StoredItem['kind'], version: r.version, print: r.print });

@Injectable()
export class DrizzleInk implements Ink {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  async note(doctorId: string, topicSlug: string): Promise<InkNote> {
    const [strokes, changes, items, rev] = await Promise.all([
      this.db.select().from(inkStrokes).where(and(eq(inkStrokes.doctorId, doctorId), eq(inkStrokes.topicSlug, topicSlug))),
      this.db.select().from(inkChanges).where(and(eq(inkChanges.doctorId, doctorId), eq(inkChanges.topicSlug, topicSlug))),
      this.db.select().from(inkItems).where(and(eq(inkItems.doctorId, doctorId), eq(inkItems.topicSlug, topicSlug))),
      this.db.select({ rev: inkRevs.rev }).from(inkRevs).where(and(eq(inkRevs.doctorId, doctorId), eq(inkRevs.topicSlug, topicSlug))),
    ]);
    return { rev: rev[0]?.rev ?? 0, strokes: strokes.map(toStroke), changes: new Map(changes.map((c) => [c.id, toChange(c)])), items: items.map(toItem) };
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
        const judged = s.judge(await this.state(tx, s));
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
        if (!applied && row.applied) gone = await this.cleared(tx, doctorId, changeId);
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
    const added = (body.add ?? []).map((a) => a.id);
    const named = [...(body.erase ?? []), ...(body.keep ?? [])];
    const mine = added.length || named.length ? await tx.select({ id: inkStrokes.id, topicSlug: inkStrokes.topicSlug, block: inkStrokes.block }).from(inkStrokes).where(and(eq(inkStrokes.doctorId, doctorId), inArray(inkStrokes.id, [...added, ...named]))) : [];
    const marks = body.hide?.length ? await tx.select({ id: highlights.id, topicSlug: highlights.topicSlug }).from(highlights).where(and(eq(highlights.doctorId, doctorId), inArray(highlights.id, body.hide))) : [];
    const namedSet = new Set(named);
    return {
      shown: { strokes: counts?.shown ?? 0, points: counts?.points ?? 0 },
      stored: counts?.stored ?? 0,
      strokeIds: new Set(mine.map((m) => m.id)),
      noteOf: new Map([...mine.filter((m) => namedSet.has(m.id)), ...marks].map((m) => [m.id, m.topicSlug])),
      blockOf: new Map(mine.filter((m) => namedSet.has(m.id)).map((m) => [m.id, m.block])),
    };
  }

  /** The strokes a change erased whose points have been cleared: its Undo cannot bring them back. */
  private async cleared(tx: Tx, doctorId: string, changeId: string): Promise<Dropped[]> {
    const rows = await tx
      .select({ id: inkStrokes.id })
      .from(inkItems)
      .innerJoin(inkStrokes, and(eq(inkStrokes.doctorId, inkItems.doctorId), eq(inkStrokes.id, inkItems.targetId)))
      .where(and(eq(inkItems.doctorId, doctorId), eq(inkItems.changeId, changeId), eq(inkItems.kind, 'erase'), isNull(inkStrokes.points)));
    return rows.map((r) => ({ id: r.id, why: 'gone' as const }));
  }
}

const revOf = async (tx: Tx, doctorId: string, topicSlug: string): Promise<number> =>
  (await tx.select({ rev: inkRevs.rev }).from(inkRevs).where(and(eq(inkRevs.doctorId, doctorId), eq(inkRevs.topicSlug, topicSlug))))[0]?.rev ?? 0;

async function bump(tx: Tx, doctorId: string, topicSlug: string): Promise<number> {
  const [r] = await tx
    .insert(inkRevs)
    .values({ doctorId, topicSlug, rev: 1 })
    .onConflictDoUpdate({ target: [inkRevs.doctorId, inkRevs.topicSlug], set: { rev: sql`${inkRevs.rev} + 1` } })
    .returning({ rev: inkRevs.rev });
  return r!.rev;
}
