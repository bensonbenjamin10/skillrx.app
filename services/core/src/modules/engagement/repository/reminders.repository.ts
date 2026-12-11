import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { reminders } from '@skillrx/db/schema/engagement';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { Settlement } from '../domain/outcome';
import { pairKey, type ReminderLog } from './reminders';

/** Advisory lock key: (namespace, key). Namespaces in use elsewhere: identity 1001–1004, billing 1101–1102. */
const TICK_LOCK = [1301, 1] as const;

@Injectable()
export class DrizzleReminderLog implements ReminderLog {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async handled(pairs: ReadonlyArray<{ doctorId: string; readingDay: string }>): Promise<Set<string>> {
    if (!pairs.length) return new Set();
    const ids = [...new Set(pairs.map((p) => p.doctorId))];
    const days = [...new Set(pairs.map((p) => p.readingDay))];
    const rows = await this.handle.db
      .select({ doctorId: reminders.doctorId, readingDay: reminders.readingDay })
      .from(reminders)
      .where(and(inArray(reminders.doctorId, ids), inArray(reminders.readingDay, days)));
    return new Set(rows.map((r) => pairKey(r.doctorId, r.readingDay)));
  }

  async claim(doctorId: string, readingDay: string, dueAt: Date, now: Date): Promise<string | null> {
    const [r] = await this.handle.db
      .insert(reminders)
      .values({ doctorId, readingDay, dueAt, claimedAt: now })
      .onConflictDoNothing({ target: [reminders.doctorId, reminders.readingDay] })
      .returning({ id: reminders.id });
    return r?.id ?? null;
  }

  async settle(id: string, s: Settlement, now: Date): Promise<void> {
    await this.handle.db
      .update(reminders)
      .set({ status: s.status, code: s.code, pushOutcome: s.pushOutcome, whatsappOutcome: s.whatsappOutcome, settledAt: now })
      .where(and(eq(reminders.id, id), eq(reminders.status, 'claimed')));
  }

  async withTickLock(fn: () => Promise<void>): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      const [row] = (await tx.execute(sql`select pg_try_advisory_xact_lock(${TICK_LOCK[0]}, ${TICK_LOCK[1]}) as got`)) as unknown as [{ got: boolean }];
      if (!row?.got) return false;
      await fn();
      return true;
    });
  }
}
