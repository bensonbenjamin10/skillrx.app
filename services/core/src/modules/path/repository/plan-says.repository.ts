import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { planSays } from '@skillrx/db/schema/path';
import { sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { PlanSays } from './plan-says';

@Injectable()
export class DrizzlePlanSays implements PlanSays {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async take(doctorId: string, day: string, max: number): Promise<boolean> {
    if (max < 1) return false;
    const rows = await this.handle.db
      .insert(planSays)
      .values({ doctorId, day, count: 1 })
      .onConflictDoUpdate({
        target: planSays.doctorId,
        // A day earlier than the one kept (she flew west, or a clock stepped back) is counted on the day kept: the
        // count never starts again inside a day, and she is never told the day's requests are used when they are not.
        set: { day: sql`greatest(${planSays.day}, ${day}::date)`, count: sql`case when ${planSays.day} >= ${day}::date then ${planSays.count} + 1 else 1 end` },
        setWhere: sql`${planSays.day} < ${day}::date or ${planSays.count} < ${max}`,
      })
      .returning({ count: planSays.count });
    return rows.length > 0;
  }
}
