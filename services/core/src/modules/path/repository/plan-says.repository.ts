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
        set: { day, count: sql`case when ${planSays.day} = ${day}::date then ${planSays.count} + 1 else 1 end` },
        // An earlier day's row (a clock that stepped back) is left alone and refused: the count never runs twice over a day.
        setWhere: sql`${planSays.day} < ${day}::date or (${planSays.day} = ${day}::date and ${planSays.count} < ${max})`,
      })
      .returning({ count: planSays.count });
    return rows.length > 0;
  }
}
