import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { reminders } from '@skillrx/db/schema/engagement';
import { and, eq, inArray, lt, ne, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { NudgeKind } from '../domain/nudge';
import type { Settlement } from '../domain/outcome';
import { type ClaimItem, pairKey, type ReminderLog } from './reminders';
import { LOCKS } from '../../../platform/locks';

/**
 * Advisory lock key: (namespace, key). Namespaces in use elsewhere: identity 1001–1004 and 1401 (the deletion tick),
 * billing 1101–1102, content 1201, learning 2101, 2201, 2301.
 */
const TICK_LOCK = [LOCKS.engagementRemindersTick, 1] as const;
/** Doctor ids per `handled` query: well under Postgres's 65,535 bind parameters whatever the audience. */
export const HANDLED_CHUNK = 5000;
/**
 * Limits on the lock's own connection (`SET LOCAL`, this transaction only). Its statements are tiny, so 20 s is only a
 * guard. It sits idle while the tick works on other pool connections, so the idle limit sits above the longest tick
 * (the service stops starting chunks after its time budget): a process that hangs holding the lock loses it to
 * Postgres within five minutes, and the per-day claim keeps the next holder from doubling anything.
 */
const LOCK_STATEMENT_TIMEOUT = '20s';
const LOCK_IDLE_TIMEOUT = '300s';

@Injectable()
export class DrizzleReminderLog implements ReminderLog {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async handled(pairs: ReadonlyArray<{ doctorId: string; readingDay: string }>, staleBefore: Date): Promise<Set<string>> {
    const byDay = new Map<string, Set<string>>();
    for (const p of pairs) {
      let ids = byDay.get(p.readingDay);
      if (!ids) byDay.set(p.readingDay, (ids = new Set()));
      ids.add(p.doctorId);
    }
    const out = new Set<string>();
    for (const [day, idSet] of byDay) {
      const ids = [...idSet];
      for (let i = 0; i < ids.length; i += HANDLED_CHUNK) {
        const rows = await this.handle.db
          .select({ doctorId: reminders.doctorId })
          .from(reminders)
          .where(
            and(
              eq(reminders.readingDay, day),
              inArray(reminders.doctorId, ids.slice(i, i + HANDLED_CHUNK)),
              or(ne(reminders.status, 'claimed'), sql`${reminders.claimedAt} >= ${staleBefore.toISOString()}::timestamptz`),
            ),
          );
        for (const r of rows) out.add(pairKey(r.doctorId, day));
      }
    }
    return out;
  }

  async claim(items: readonly ClaimItem[], now: Date, staleBefore: Date): Promise<Map<string, string>> {
    if (!items.length) return new Map();
    const rows = await this.handle.db
      .insert(reminders)
      .values(items.map((c) => ({ doctorId: c.doctorId, readingDay: c.readingDay, dueAt: c.dueAt, claimedAt: now })))
      .onConflictDoUpdate({
        target: [reminders.doctorId, reminders.readingDay],
        set: { claimedAt: now, dueAt: sql`excluded.due_at` },
        setWhere: and(eq(reminders.status, 'claimed'), lt(reminders.claimedAt, staleBefore)),
      })
      .returning({ id: reminders.id, doctorId: reminders.doctorId, readingDay: reminders.readingDay });
    return new Map(rows.map((r) => [pairKey(r.doctorId, r.readingDay), r.id]));
  }

  async markSending(items: ReadonlyArray<{ id: string; kind: NudgeKind }>, claimedAt: Date): Promise<Set<string>> {
    const out = new Set<string>();
    if (!items.length) return out;
    // One statement per kind (at most three), in one transaction: a failure leaves every row `claimed`, for a later
    // tick to claim again, never some rows `sending` with nothing sent (PR 232 review L1).
    await this.handle.db.transaction(async (tx) => {
      for (const kind of new Set(items.map((i) => i.kind))) {
        const ids = items.filter((i) => i.kind === kind).map((i) => i.id);
        const rows = await tx
          .update(reminders)
          .set({ status: 'sending', kind })
          .where(and(inArray(reminders.id, ids), eq(reminders.status, 'claimed'), eq(reminders.claimedAt, claimedAt)))
          .returning({ id: reminders.id });
        for (const r of rows) out.add(r.id);
      }
    });
    return out;
  }

  async settle(id: string, s: Settlement, now: Date): Promise<void> {
    await this.handle.db
      .update(reminders)
      .set({ status: s.status, code: s.code, pushOutcome: s.pushOutcome, whatsappOutcome: s.whatsappOutcome, settledAt: now })
      .where(and(eq(reminders.id, id), inArray(reminders.status, ['claimed', 'sending'])));
  }

  async withTickLock(fn: () => Promise<void>): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      const [row] = (await tx.execute(sql`select pg_try_advisory_xact_lock(${TICK_LOCK[0]}, ${TICK_LOCK[1]}) as got`)) as unknown as [{ got: boolean }];
      if (!row?.got) return false;
      await tx.execute(sql.raw(`set local statement_timeout = '${LOCK_STATEMENT_TIMEOUT}'`));
      await tx.execute(sql.raw(`set local idle_in_transaction_session_timeout = '${LOCK_IDLE_TIMEOUT}'`));
      await fn();
      return true;
    });
  }
}
