import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { meterBeats, meterCredits, meterDays, meterStops } from '@skillrx/db/schema/billing';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/**
 * Account deletion (platform/erasure.ts): the doctor's reading days, with their credits, beats and stops first (each
 * points at its day). **Kept on purpose:** `entitlements`, `checkouts` and `payment_events`, the record of money taken,
 * which holds ids, amounts and dates and nothing about the person but the doctor's id (docs/domains/billing.md, "An
 * account that is gone"); a store's transfer to the person's new account still moves their subscription.
 */
const TABLES = [meterCredits, meterBeats, meterStops, meterDays] as const;

@Injectable()
export class BillingEraser implements DoctorEraser {
  readonly context = 'billing';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
