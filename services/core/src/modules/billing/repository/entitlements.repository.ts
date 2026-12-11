import { Inject, Injectable } from '@nestjs/common';
import type { Db, DbHandle } from '@skillrx/db';
import { checkouts, entitlements, paymentEvents } from '@skillrx/db/schema/billing';
import { and, desc, eq, gt, gte, inArray, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ActiveEntitlement } from '../domain/model';
import { applyStoreEvent, OPEN_STATUSES, webPeriod, type EntitlementStatus, type StoreEvent } from '../domain/subscription';
import type { Applied, Entitlements, RecordedEvent, StoredCheckout } from './entitlements';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
type Conn = Db | Tx;
/** Advisory-lock namespace for a doctor's plans (the meter uses 1101). */
const PLAN_LOCK = 1102;

const lock = (tx: Tx, doctorId: string) => tx.execute(sql`select pg_advisory_xact_lock(${PLAN_LOCK}, hashtext(${doctorId}))`);

/** Records the event once; false when it was recorded before (a redelivery). */
async function firstTime(tx: Tx, e: RecordedEvent | undefined, outcome: string): Promise<boolean> {
  if (!e) return true;
  const rows = await tx
    .insert(paymentEvents)
    .values({ provider: e.provider, eventId: e.eventId, type: e.type, doctorId: e.doctorId, ref: e.ref, outcome, payload: e.payload ?? {} })
    .onConflictDoNothing()
    .returning({ id: paymentEvents.id });
  return rows.length > 0;
}

const setOutcome = (tx: Tx, e: RecordedEvent | undefined, outcome: string) =>
  e ? tx.update(paymentEvents).set({ outcome }).where(and(eq(paymentEvents.provider, e.provider), eq(paymentEvents.eventId, e.eventId))) : Promise.resolve();

async function openUntil(c: Conn, doctorId: string, now: Date): Promise<Date | null> {
  const [r] = await c
    .select({ end: entitlements.periodEnd })
    .from(entitlements)
    .where(and(eq(entitlements.doctorId, doctorId), inArray(entitlements.status, [...OPEN_STATUSES]), gt(entitlements.periodEnd, now)))
    .orderBy(desc(entitlements.periodEnd))
    .limit(1);
  return r?.end ?? null;
}

@Injectable()
export class DrizzleEntitlements implements Entitlements {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async active(doctorId: string, now: Date): Promise<ActiveEntitlement | null> {
    const [r] = await this.handle.db
      .select({ plan: entitlements.plan, periodEnd: entitlements.periodEnd, source: entitlements.source, willRenew: entitlements.willRenew })
      .from(entitlements)
      .where(and(eq(entitlements.doctorId, doctorId), inArray(entitlements.status, [...OPEN_STATUSES]), gt(entitlements.periodEnd, now)))
      .orderBy(desc(entitlements.periodEnd))
      .limit(1);
    return r ? { ...r, source: r.source as ActiveEntitlement['source'] } : null;
  }

  async createCheckout(c: { orderId: string; doctorId: string; plan: string; amountPaise: number; currency: string; provider: string }): Promise<void> {
    await this.handle.db.insert(checkouts).values(c);
  }

  async checkout(orderId: string): Promise<StoredCheckout | null> {
    const [r] = await this.handle.db
      .select({ orderId: checkouts.orderId, doctorId: checkouts.doctorId, plan: checkouts.plan, amountPaise: checkouts.amountPaise, status: checkouts.status, createdAt: checkouts.createdAt })
      .from(checkouts)
      .where(eq(checkouts.orderId, orderId))
      .limit(1);
    return r ? { ...r, status: r.status as StoredCheckout['status'] } : null;
  }

  async hasPending(doctorId: string, since: Date): Promise<boolean> {
    const [r] = await this.handle.db
      .select({ orderId: checkouts.orderId })
      .from(checkouts)
      .where(and(eq(checkouts.doctorId, doctorId), eq(checkouts.status, 'pending'), gte(checkouts.updatedAt, since)))
      .limit(1);
    return !!r;
  }

  grantWeb(input: { orderId: string; paymentId: string; period: 'month' | 'year'; now: Date; event?: RecordedEvent }): Promise<Applied<'granted' | 'already' | 'unknown_order'>> {
    return this.handle.db.transaction(async (tx) => {
      const [c] = await tx.select().from(checkouts).where(eq(checkouts.orderId, input.orderId)).limit(1);
      if (!(await firstTime(tx, input.event, 'received'))) return 'duplicate';
      if (!c) {
        await setOutcome(tx, input.event, 'unknown_order');
        return 'unknown_order';
      }
      await lock(tx, c.doctorId);
      // Under the doctor's lock: the first proof of payment flips the order; any later one finds it paid.
      const flipped = await tx
        .update(checkouts)
        .set({ status: 'paid', paymentId: input.paymentId, updatedAt: input.now })
        .where(and(eq(checkouts.orderId, input.orderId), inArray(checkouts.status, ['open', 'pending', 'failed'])))
        .returning({ orderId: checkouts.orderId });
      if (!flipped.length) {
        await setOutcome(tx, input.event, 'already');
        return 'already';
      }
      const { start, end } = webPeriod(input.now, await openUntil(tx, c.doctorId, input.now), input.period);
      await tx.insert(entitlements).values({
        doctorId: c.doctorId,
        plan: c.plan,
        status: 'active',
        periodStart: start,
        periodEnd: end,
        source: 'web',
        externalRef: c.orderId,
        willRenew: false,
        createdAt: input.now,
        updatedAt: input.now,
      });
      await setOutcome(tx, input.event, 'granted');
      return 'granted';
    });
  }

  markCheckout(input: { orderId: string; status: 'pending' | 'failed'; event?: RecordedEvent }): Promise<Applied<'updated' | 'unchanged'>> {
    return this.handle.db.transaction(async (tx) => {
      if (!(await firstTime(tx, input.event, 'received'))) return 'duplicate';
      // A payment failing after another one succeeded leaves the order paid; a pending one never undoes a failure's retry.
      const from = input.status === 'pending' ? ['open', 'failed'] : ['open', 'pending'];
      const rows = await tx
        .update(checkouts)
        .set({ status: input.status, updatedAt: new Date() })
        .where(and(eq(checkouts.orderId, input.orderId), inArray(checkouts.status, from)))
        .returning({ orderId: checkouts.orderId });
      const outcome = rows.length ? 'updated' : 'unchanged';
      await setOutcome(tx, input.event, outcome === 'updated' ? input.status : 'unchanged');
      return outcome;
    });
  }

  refundWeb(input: { orderId: string | null; paymentId: string | null; now: Date; event: RecordedEvent }): Promise<Applied<'ended' | 'unknown_order'>> {
    return this.handle.db.transaction(async (tx) => {
      if (!(await firstTime(tx, input.event, 'received'))) return 'duplicate';
      const by = input.orderId ? eq(checkouts.orderId, input.orderId) : input.paymentId ? eq(checkouts.paymentId, input.paymentId) : null;
      const [c] = by ? await tx.select().from(checkouts).where(by).limit(1) : [];
      if (!c) {
        await setOutcome(tx, input.event, 'unknown_order');
        return 'unknown_order';
      }
      await lock(tx, c.doctorId);
      await tx.update(checkouts).set({ status: 'refunded', updatedAt: input.now }).where(eq(checkouts.orderId, c.orderId));
      // Ends now; a plan bought to start later (after another) ends before it starts.
      await tx
        .update(entitlements)
        .set({ status: 'refunded', periodEnd: sql`least(${entitlements.periodEnd}, greatest(${entitlements.periodStart}, ${input.now.toISOString()}::timestamptz))`, willRenew: false, updatedAt: input.now })
        .where(and(eq(entitlements.source, 'web'), eq(entitlements.externalRef, c.orderId)));
      await setOutcome(tx, input.event, 'ended');
      return 'ended';
    });
  }

  record(event: RecordedEvent, outcome: string): Promise<Applied<'recorded'>> {
    return this.handle.db.transaction(async (tx) => ((await firstTime(tx, event, outcome)) ? 'recorded' : 'duplicate'));
  }

  applyStore(event: StoreEvent, plan: string | null, now: Date, record: RecordedEvent): Promise<Applied<string>> {
    const doctorId = event.doctorId!;
    const ref = event.ref!;
    return this.handle.db.transaction(async (tx) => {
      if (!(await firstTime(tx, record, 'received'))) return 'duplicate';
      await lock(tx, doctorId);
      const [row] = await tx.select().from(entitlements).where(and(eq(entitlements.source, 'store'), eq(entitlements.externalRef, ref))).limit(1);
      const current = row ? { ...row, status: row.status as EntitlementStatus } : null;
      const r = applyStoreEvent(current, event, plan, now);
      if (r.change === 'none') {
        await setOutcome(tx, record, r.why);
        return r.why;
      }
      const values = { doctorId, ...r.next, updatedAt: now };
      if (row) await tx.update(entitlements).set(values).where(eq(entitlements.id, row.id));
      else await tx.insert(entitlements).values({ ...values, source: 'store', externalRef: ref, createdAt: now });
      await setOutcome(tx, record, r.outcome);
      return r.outcome;
    });
  }
}
