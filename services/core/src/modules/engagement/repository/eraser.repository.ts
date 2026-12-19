import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { nudgeSettings, reminders } from '@skillrx/db/schema/engagement';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/** Account deletion (platform/erasure.ts): the log of nudges sent to the doctor, and their nudge settings. Engagement keeps nothing. */
const TABLES = [reminders, nudgeSettings] as const;

@Injectable()
export class EngagementEraser implements DoctorEraser {
  readonly context = 'engagement';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
