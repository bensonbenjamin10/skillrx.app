import { Inject, Injectable } from '@nestjs/common';
import { WeeksFirst, WeeksSettings } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { planSettings, profiles } from '@skillrx/db/schema/path';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { DB } from '../../../platform/database.module';
import { log } from '../../../platform/log';
import { NO_WEEKS, type StoredWeeks } from '../domain/weeks';
import type { PlanSettings, WeeksEffect } from './plan-settings';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
type Reader = Pick<DbHandle['db'], 'select'>;

/** The row's json as it must read. A row that does not is read as no settings, and logged. */
const Kept = z.object({
  days: z.array(z.object({ date: z.iso.date(), minutes: z.number().int().min(0).max(1440) })),
  firsts: z.array(z.object({ from: z.iso.date(), first: WeeksFirst.nullable() })),
  dailyHistory: z.array(z.object({ until: z.iso.date(), minutes: z.number().int().positive() })),
  previous: WeeksSettings.nullable(),
});

async function read(db: Reader, doctorId: string): Promise<StoredWeeks> {
  const [r] = await db.select().from(planSettings).where(eq(planSettings.doctorId, doctorId)).limit(1);
  if (!r) return NO_WEEKS;
  const kept = Kept.safeParse({ days: r.days, firsts: r.firsts, dailyHistory: r.dailyHistory, previous: r.previous });
  if (kept.success) return { ...kept.data, version: r.version };
  log.error('WEEKS_ROW_UNREADABLE', 'a doctor’s plan settings do not read; laid as if none were set', { issue: kept.error.issues[0]?.path.join('.') });
  return { ...NO_WEEKS, version: r.version };
}

async function keep(tx: Tx, doctorId: string, s: StoredWeeks, now: Date): Promise<void> {
  const row = { days: s.days, firsts: s.firsts, dailyHistory: s.dailyHistory, previous: s.previous, version: s.version, changedAt: now };
  await tx
    .insert(planSettings)
    .values({ doctorId, ...row })
    .onConflictDoUpdate({ target: planSettings.doctorId, set: row });
}

/**
 * Applies a goal save's effect on the settings inside that save's transaction. The caller holds the profile's row
 * lock, which every write of the settings takes first.
 */
export async function settleWeeks(tx: Tx, doctorId: string, effect: WeeksEffect, now: Date): Promise<void> {
  const stored = await read(tx, doctorId);
  const next = effect(stored);
  if (next !== stored) await keep(tx, doctorId, next, now);
}

@Injectable()
export class DrizzlePlanSettings implements PlanSettings {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  find(doctorId: string): Promise<StoredWeeks> {
    return read(this.handle.db, doctorId);
  }

  update<R>(doctorId: string, change: (stored: StoredWeeks) => { write: StoredWeeks | null; result: R }, now: Date): Promise<R | null> {
    return this.handle.db.transaction(async (tx) => {
      const [profile] = await tx.select({ doctorId: profiles.doctorId }).from(profiles).where(eq(profiles.doctorId, doctorId)).for('update').limit(1);
      if (!profile) return null;
      const { write, result } = change(await read(tx, doctorId));
      if (write) await keep(tx, doctorId, write, now);
      return result;
    });
  }
}
