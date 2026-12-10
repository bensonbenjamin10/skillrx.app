import { Inject, Injectable } from '@nestjs/common';
import type { DailyMinutes, SegmentId } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { profiles } from '@skillrx/db/schema/path';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ProfileState } from '../domain/profile';
import type { Profiles } from './profiles';

type Row = typeof profiles.$inferSelect;
type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
type Change<E> = { ok: true; state: ProfileState } | { ok: false; refusal: E };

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
    change: (current: ProfileState | null) => Change<E>,
    now: Date,
  ): Promise<Change<E>> {
    return this.handle.db.transaction(async (tx) => {
      const lock = () => tx.select().from(profiles).where(eq(profiles.doctorId, doctorId)).for('update').limit(1);
      const [r] = await lock();
      if (r) return this.write(tx, doctorId, change(toState(r)), now);
      // First save. Two first saves can race (two devices): both see no row. Insert or do nothing; the loser's insert
      // waits on the winner's key, then does nothing, and the loser re-runs its change on the winner's row under the
      // lock, so it merges its answers into the winner's instead of overwriting them.
      const first = change(null);
      if (!first.ok) return first;
      const inserted = await tx
        .insert(profiles)
        .values({ doctorId, ...first.state, updatedAt: now })
        .onConflictDoNothing({ target: profiles.doctorId })
        .returning({ doctorId: profiles.doctorId });
      if (inserted.length) return first;
      const [winner] = await lock();
      return this.write(tx, doctorId, change(winner ? toState(winner) : null), now);
    });
  }

  private async write<E>(tx: Tx, doctorId: string, result: Change<E>, now: Date): Promise<Change<E>> {
    if (!result.ok) return result;
    await tx.update(profiles).set({ ...result.state, updatedAt: now }).where(eq(profiles.doctorId, doctorId));
    return result;
  }
}
