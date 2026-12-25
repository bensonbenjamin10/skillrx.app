import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { asks, questions, saves } from '@skillrx/db/schema/updates';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';
import { lockDoctor } from './doctors.repository';

/** Account deletion (platform/erasure.ts): her saves, asks and questions (with their answers). A sign-off and an answer she gave as an admin stay. */
const TABLES = [saves, asks, questions] as const;

@Injectable()
export class UpdatesEraser implements DoctorEraser {
  readonly context = 'updates';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      await lockDoctor(tx, doctorId);
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
