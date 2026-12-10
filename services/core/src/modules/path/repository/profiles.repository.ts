import { Inject, Injectable } from '@nestjs/common';
import type { DailyMinutes, SegmentId } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { profiles } from '@skillrx/db/schema/path';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ProfileState } from '../domain/profile';
import type { Profiles } from './profiles';

type Row = typeof profiles.$inferSelect;

/** The row as the domain sees it. Ids and enums were checked by the service before they were written. */
const toState = (r: Row): ProfileState => ({
  segment: r.segment as SegmentId | null,
  residencyYear: r.residencyYear,
  specialtyId: r.specialtyId,
  examId: r.examId,
  targetDate: r.targetDate,
  targetDateSetBy: r.targetDateSetBy as ProfileState['targetDateSetBy'],
  dailyMinutes: r.dailyMinutes as DailyMinutes | null,
  completedAt: r.completedAt,
});

@Injectable()
export class DrizzleProfiles implements Profiles {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async find(doctorId: string): Promise<ProfileState | null> {
    const [r] = await this.handle.db.select().from(profiles).where(eq(profiles.doctorId, doctorId)).limit(1);
    return r ? toState(r) : null;
  }

  async update<E>(
    doctorId: string,
    change: (current: ProfileState | null) => { ok: true; state: ProfileState } | { ok: false; refusal: E },
    now: Date,
  ): Promise<{ ok: true; state: ProfileState } | { ok: false; refusal: E }> {
    return this.handle.db.transaction(async (tx) => {
      const [r] = await tx.select().from(profiles).where(eq(profiles.doctorId, doctorId)).for('update').limit(1);
      const result = change(r ? toState(r) : null);
      if (!result.ok) return result;
      const s = result.state;
      const values = { ...s, updatedAt: now };
      // A first save races only another first save: the conflict turns the loser into an update of the winner's row.
      // Both were computed from "no profile", so the later one wins, as it would one after the other.
      await tx.insert(profiles).values({ doctorId, ...values }).onConflictDoUpdate({ target: profiles.doctorId, set: values });
      return result;
    });
  }
}
