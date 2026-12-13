import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { waitlist, waitlistCounts } from '@skillrx/db/schema/engagement';
import { and, eq, isNotNull, lt, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { WaitlistStore, WaitlistTake } from './waitlist';

/** Thrown inside the counting transaction to roll it back whole. */
class Over extends Error {
  constructor(readonly cap: 'address' | 'all') {
    super('over');
  }
}

@Injectable()
export class DrizzleWaitlist implements WaitlistStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  /**
   * One short transaction, rows always in the order address, all. Each row is raised only while under its cap (the
   * insert-or-update holds the row's lock, so requests sent at once count one after another and the cap is exact); a
   * full row rolls the whole transaction back, so a refused request counts nothing.
   */
  async take(day: string, addressKey: string, caps: { address: number; all: number }): Promise<WaitlistTake> {
    try {
      return await this.db.transaction(async (tx) => {
        const raise = async (kind: 'address' | 'all', key: string, cap: number): Promise<void> => {
          if (cap < 1) throw new Over(kind);
          const [row] = await tx
            .insert(waitlistCounts)
            .values({ day, kind, key, count: 1 })
            .onConflictDoUpdate({ target: [waitlistCounts.day, waitlistCounts.kind, waitlistCounts.key], set: { count: sql`${waitlistCounts.count} + 1` }, setWhere: lt(waitlistCounts.count, cap) })
            .returning({ count: waitlistCounts.count });
          if (!row) throw new Over(kind);
        };
        await raise('address', addressKey, caps.address);
        await raise('all', '', caps.all);
        return { ok: true as const };
      });
    } catch (e) {
      if (e instanceof Over) return { ok: false, cap: e.cap };
      throw e;
    }
  }

  async join(entry: { phoneKey: string; phoneSealed: string; specialtyId: string }): Promise<void> {
    await this.db.insert(waitlist).values(entry).onConflictDoNothing({ target: [waitlist.phoneKey, waitlist.specialtyId] });
  }

  async leave(phoneKey: string): Promise<number> {
    return (await this.db.delete(waitlist).where(eq(waitlist.phoneKey, phoneKey)).returning({ id: waitlist.id })).length;
  }

  async purge(day: string, cutoffs: { listed: Date; sent: Date }): Promise<{ counts: number; rows: number }> {
    const counts = (await this.db.delete(waitlistCounts).where(lt(waitlistCounts.day, day)).returning({ day: waitlistCounts.day })).length;
    const rows = (
      await this.db
        .delete(waitlist)
        .where(or(lt(waitlist.createdAt, cutoffs.listed), and(isNotNull(waitlist.notifiedAt), lt(waitlist.notifiedAt, cutoffs.sent))))
        .returning({ id: waitlist.id })
    ).length;
    return { counts, rows };
  }
}
