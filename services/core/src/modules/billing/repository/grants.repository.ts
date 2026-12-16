import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { entitlements, grantAudit } from '@skillrx/db/schema/billing';
import { and, asc, eq, gt, inArray } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { OPEN_STATUSES } from '../domain/subscription';
import { lock, shiftQueue } from './entitlements.repository';
import type { GrantActor, OpenGrant, PlanGrants } from './grants';

const openGrants = (doctorId: string, now: Date) =>
  and(eq(entitlements.doctorId, doctorId), eq(entitlements.source, 'grant'), inArray(entitlements.status, [...OPEN_STATUSES]), gt(entitlements.periodEnd, now));

const audit = (by: GrantActor) => ({ adminId: by.adminId, reason: by.reason, traceId: by.traceId });

@Injectable()
export class DrizzlePlanGrants implements PlanGrants {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  open(doctorId: string, now: Date): Promise<OpenGrant[]> {
    return this.handle.db
      .select({ id: entitlements.id, plan: entitlements.plan, periodStart: entitlements.periodStart, periodEnd: entitlements.periodEnd })
      .from(entitlements)
      .where(openGrants(doctorId, now))
      .orderBy(asc(entitlements.periodStart));
  }

  grant(input: { grantId: string; doctorId: string; plan: string; end: Date; now: Date; by: GrantActor }): Promise<'granted' | 'already' | 'conflict'> {
    return this.handle.db.transaction(async (tx) => {
      await lock(tx, input.doctorId);
      const [row] = await tx
        .insert(entitlements)
        .values({
          doctorId: input.doctorId,
          plan: input.plan,
          status: 'active',
          periodStart: input.now,
          periodEnd: input.end,
          source: 'grant',
          externalRef: input.grantId,
          willRenew: false,
          createdAt: input.now,
          updatedAt: input.now,
        })
        .onConflictDoNothing()
        .returning({ id: entitlements.id });
      if (!row) {
        // The grantId was used before: the same grant sent again, or another grant under its id (PR 217 review, m1).
        const [was] = await tx
          .select({ doctorId: entitlements.doctorId, plan: entitlements.plan })
          .from(entitlements)
          .where(and(eq(entitlements.source, 'grant'), eq(entitlements.externalRef, input.grantId)))
          .limit(1);
        return was && was.doctorId === input.doctorId && was.plan === input.plan ? 'already' : 'conflict';
      }
      await tx.insert(grantAudit).values({ at: input.now, action: 'grant', doctorId: input.doctorId, entitlementId: row.id, plan: input.plan, periodStart: input.now, periodEnd: input.end, ...audit(input.by) });
      return 'granted';
    });
  }

  revokeAll(input: { doctorId: string; now: Date; by: GrantActor }): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      await lock(tx, input.doctorId);
      const open = await tx.select().from(entitlements).where(openGrants(input.doctorId, input.now)).for('update');
      for (const e of open) {
        // Ends now; a grant set to start later ends before it starts.
        const newEnd = new Date(Math.min(e.periodEnd.getTime(), Math.max(e.periodStart.getTime(), input.now.getTime())));
        await tx.update(entitlements).set({ status: 'expired', periodEnd: newEnd, updatedAt: input.now }).where(eq(entitlements.id, e.id));
        await tx.insert(grantAudit).values({ at: input.now, action: 'revoke', doctorId: input.doctorId, entitlementId: e.id, plan: e.plan, periodStart: e.periodStart, periodEnd: newEnd, ...audit(input.by) });
        // Web plans bought during the grant were queued after it: they move earlier by what was cut, as after a refund.
        await shiftQueue(tx, input.doctorId, e.id, newEnd, e.periodEnd, input.now);
      }
      return open.length;
    });
  }
}
