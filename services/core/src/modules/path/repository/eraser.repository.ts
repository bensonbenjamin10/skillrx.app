import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { goalChanges, planSays, planSettings, profiles } from '@skillrx/db/schema/path';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/**
 * Account deletion (platform/erasure.ts): the doctor's goal, textbook, reminder time and place, the history of their
 * goal changes, the days they set and what they asked to read first (Your weeks), and the day's count of typed
 * requests Rx read for them. Path keeps nothing about a
 * doctor who is gone. The profile goes first: a save of the goal and every write of the settings take its row lock
 * before they touch the other two, so the eraser waits for them there and never holds a row they are waiting on.
 */
const TABLES = [profiles, planSettings, goalChanges, planSays] as const;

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
