import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { rxDemoCounts } from '@skillrx/db/schema/learning';
import { and, eq, gt, lt, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DemoCaps, DemoTake, RxDemo } from './rx-demo';

type Kind = 'visitor' | 'address' | 'all';

/** Thrown inside the counting transaction to roll it back whole. */
class Over extends Error {
  constructor(
    readonly cap: Kind,
    readonly visitor: number,
  ) {
    super('over');
  }
}

@Injectable()
export class DrizzleRxDemo implements RxDemo {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  /**
   * One short transaction, the rows always in the order visitor, address, all (so two calls never wait on each
   * other in a ring). Each row is raised only while it is under its cap: the insert-or-update takes the row's lock,
   * so calls sent at once are counted one after another and the cap is exact. A row that is full raises nothing, and
   * the whole transaction is rolled back: a refused call costs nobody anything.
   */
  async take(day: string, keys: { visitor: string; address: string }, caps: DemoCaps): Promise<DemoTake> {
    try {
      return await this.db.transaction(async (tx) => {
        const raise = async (kind: Kind, key: string, cap: number): Promise<number | null> => {
          if (cap < 1) return null;
          const [row] = await tx
            .insert(rxDemoCounts)
            .values({ day, kind, key, count: 1 })
            .onConflictDoUpdate({ target: [rxDemoCounts.day, rxDemoCounts.kind, rxDemoCounts.key], set: { count: sql`${rxDemoCounts.count} + 1` }, setWhere: lt(rxDemoCounts.count, cap) })
            .returning({ count: rxDemoCounts.count });
          return row?.count ?? null;
        };
        const visitor = await raise('visitor', keys.visitor, caps.visitor);
        if (visitor === null) throw new Over('visitor', caps.visitor);
        if ((await raise('address', keys.address, caps.address)) === null) throw new Over('address', visitor - 1);
        const all = await raise('all', '', caps.all);
        if (all === null) throw new Over('all', visitor - 1);
        return { ok: true as const, visitor, all };
      });
    } catch (e) {
      if (e instanceof Over) return { ok: false, cap: e.cap, visitor: e.visitor };
      throw e;
    }
  }

  async giveBack(day: string, visitorKey: string): Promise<void> {
    await this.db
      .update(rxDemoCounts)
      .set({ count: sql`${rxDemoCounts.count} - 1` })
      .where(and(eq(rxDemoCounts.day, day), eq(rxDemoCounts.kind, 'visitor'), eq(rxDemoCounts.key, visitorKey), gt(rxDemoCounts.count, 0)));
  }

  async purge(day: string): Promise<number> {
    return (await this.db.delete(rxDemoCounts).where(lt(rxDemoCounts.day, day)).returning({ day: rxDemoCounts.day })).length;
  }
}
