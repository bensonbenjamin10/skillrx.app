import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { goalChanges, profiles } from '@skillrx/db/schema/path';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/**
 * Account deletion (platform/erasure.ts): the doctor's goal, textbook, reminder time and place, and the history of
 * their goal changes. Path keeps nothing about a doctor who is gone.
 */
const TABLES = [goalChanges, profiles] as const;

@Injectable()
export class PathEraser implements DoctorEraser {
  readonly context = 'path';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
