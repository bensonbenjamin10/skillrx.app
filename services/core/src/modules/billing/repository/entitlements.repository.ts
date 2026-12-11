import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { entitlements } from '@skillrx/db/schema/billing';
import { and, desc, eq, gt } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ActiveEntitlement } from '../domain/model';
import type { Entitlements } from './entitlements';

@Injectable()
export class DrizzleEntitlements implements Entitlements {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async active(doctorId: string, now: Date): Promise<ActiveEntitlement | null> {
    const [r] = await this.handle.db
      .select({ plan: entitlements.plan, periodEnd: entitlements.periodEnd, source: entitlements.source })
      .from(entitlements)
      .where(and(eq(entitlements.doctorId, doctorId), eq(entitlements.status, 'active'), gt(entitlements.periodEnd, now)))
      .orderBy(desc(entitlements.periodEnd))
      .limit(1);
    return r ?? null;
  }
}
