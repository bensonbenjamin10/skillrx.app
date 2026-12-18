import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { deliveries, pushDevices } from '@skillrx/db/schema/messaging';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/** Account deletion (platform/erasure.ts): the push tokens of the doctor's installs, and what became of her messages. */
const TABLES = [pushDevices, deliveries] as const;

@Injectable()
export class MessagingEraser implements DoctorEraser {
  readonly context = 'messaging';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
