import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { grantAudit, meterBeats, meterCredits, meterDays, meterListenSpans, meterStops } from '@skillrx/db/schema/billing';
import { eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';
import { METER_LOCK } from './meter.repository';

/**
 * Account deletion (platform/erasure.ts): the doctor's reading days, with their credits, beats, offline listening spans and stops first (each
 * points at its day), and the audit of plans an admin granted them (`grant_audit`: it holds the admin's reason, free
 * text; the grant's entitlement row stays with the others).
 * **Kept on purpose:** `entitlements`, `checkouts` and `payment_events`, the record of money taken,
 * which holds ids, amounts and dates and nothing about the person but the doctor's id (docs/domains/billing.md, "An
 * account that is gone"); a store's transfer to the person's new account still moves their subscription.
 *
 * Under the meter's own lock for the doctor: a beat from a phone whose token still has minutes to live would otherwise
 * land between the deletes, and the day it points at could not go (PR 72 review, M1). Such a beat waits, then opens a
 * new day, which the deletion's second pass removes.
 */
const TABLES = [meterCredits, meterBeats, meterListenSpans, meterStops, meterDays, grantAudit] as const;

@Injectable()
export class BillingEraser implements DoctorEraser {
  readonly context = 'billing';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${METER_LOCK}, hashtext(${doctorId}))`);
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
