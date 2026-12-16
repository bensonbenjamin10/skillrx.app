import { Inject, Injectable } from '@nestjs/common';
import type { Db, DbHandle } from '@skillrx/db';
import { checkouts, entitlements, paymentEvents } from '@skillrx/db/schema/billing';
import { and, asc, count, desc, eq, gt, gte, inArray, lt, lte, ne, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { PaidPlan } from '../domain/account-plan';
import type { ActiveEntitlement } from '../domain/model';
import { applyStoreEvent, OPEN_STATUSES, webPeriod, type EntitlementStatus, type PlanTail, type StoreEvent, type StoreName } from '../domain/subscription';
import type { Applied, Entitlements, RecordedEvent, Reversal, StoredCheckout, WebGrant } from './entitlements';
import { LOCKS } from '../../../platform/locks';

export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
type Conn = Db | Tx;
/** Advisory-lock namespace for a doctor's plans (the meter uses 1101). */
const PLAN_LOCK = LOCKS.billingPlan;

export const lock = (tx: Tx, doctorId: string) => tx.execute(sql`select pg_advisory_xact_lock(${PLAN_LOCK}, hashtext(${doctorId}))`);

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

/**
 * The end of the doctor's queue of plans: the latest end of a plan not over (running or queued to start later), with
 * its anchor day. A new web plan starts there. Unlike `active`, a queued plan counts: the queue is what is paid for.
 */
async function tail(c: Conn, doctorId: string, now: Date): Promise<PlanTail | null> {
  const [r] = await c
    .select({ end: entitlements.periodEnd, anchorDay: entitlements.anchorDay })
    .from(entitlements)
    .where(and(eq(entitlements.doctorId, doctorId), inArray(entitlements.status, [...OPEN_STATUSES]), gt(entitlements.periodEnd, now)))
    .orderBy(desc(entitlements.periodEnd))
    .limit(1);
  return r ?? null;
}

/**
 * After a web plan is cut from `oldEnd` back to `newEnd`, the web plans queued after it without a gap (each starting
 * where the one before ended) move earlier by what was cut, and take the day of their new end as their anchor (review
 * M1, L4). A plan after a gap (another source's plan between them) stays where it is, and the chain never moves into
 * another open plan's period: it starts no earlier than the end of any open plan but the cut one that covers the cut
 * time. Any source counts: a grant runs beside a web plan already running, so after a grant is revoked the web plan
 * queued after it moves to the end of that running web plan, not on top of it (PR 217 review, M1). For a refund this
 * changes nothing: the web plans before the cut one in its chain end at or before its new end.
 */
export async function shiftQueue(tx: Tx, doctorId: string, cutId: string, newEnd: Date, oldEnd: Date, now: Date): Promise<void> {
  const [cover] = await tx
    .select({ end: sql<Date>`max(${entitlements.periodEnd})`.mapWith(entitlements.periodEnd) })
    .from(entitlements)
    .where(
      and(
        eq(entitlements.doctorId, doctorId),
        ne(entitlements.id, cutId),
        inArray(entitlements.status, [...OPEN_STATUSES]),
        lt(entitlements.periodStart, oldEnd),
        gt(entitlements.periodEnd, newEnd),
      ),
    );
  const from = cover?.end && cover.end > newEnd ? cover.end : newEnd;
  const gap = oldEnd.getTime() - from.getTime();
  if (gap <= 0) return;
  const queued = await tx
    .select({ id: entitlements.id, periodStart: entitlements.periodStart, periodEnd: entitlements.periodEnd })
    .from(entitlements)
    .where(
      and(
        eq(entitlements.doctorId, doctorId),
        eq(entitlements.source, 'web'),
        inArray(entitlements.status, [...OPEN_STATUSES]),
        gte(entitlements.periodStart, oldEnd),
        ne(entitlements.id, cutId),
      ),
    )
    .orderBy(asc(entitlements.periodStart));
  let chainEnd = oldEnd.getTime();
  for (const q of queued) {
    if (q.periodStart.getTime() !== chainEnd) break;
    chainEnd = q.periodEnd.getTime();
    const end = new Date(q.periodEnd.getTime() - gap);
    await tx
      .update(entitlements)
      .set({ periodStart: new Date(q.periodStart.getTime() - gap), periodEnd: end, anchorDay: end.getUTCDate(), updatedAt: now })
      .where(eq(entitlements.id, q.id));
  }
}

const CHECKOUT_COLUMNS = {
  orderId: checkouts.orderId,
  doctorId: checkouts.doctorId,
  plan: checkouts.plan,
  amountPaise: checkouts.amountPaise,
  currency: checkouts.currency,
  provider: checkouts.provider,
  status: checkouts.status,
  paymentId: checkouts.paymentId,
  createdAt: checkouts.createdAt,
};
const asCheckout = (r: { status: string } & Omit<StoredCheckout, 'status'>): StoredCheckout => ({ ...r, status: r.status as StoredCheckout['status'] });

/** A plan counts as started up to 1 s early: the database keeps microseconds and its own clock, the app milliseconds. */
const startedBy = (now: Date): Date => new Date(now.getTime() + 1000);

@Injectable()
export class DrizzleEntitlements implements Entitlements {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async active(doctorId: string, now: Date): Promise<ActiveEntitlement | null> {
    const [r] = await this.handle.db
      .select({ plan: entitlements.plan, periodEnd: entitlements.periodEnd, source: entitlements.source, willRenew: entitlements.willRenew })
      .from(entitlements)
      .where(
        and(eq(entitlements.doctorId, doctorId), inArray(entitlements.status, [...OPEN_STATUSES]), lte(entitlements.periodStart, startedBy(now)), gt(entitlements.periodEnd, now)),
      )
      .orderBy(desc(entitlements.periodEnd))
      .limit(1);
    return r ? { ...r, source: r.source as ActiveEntitlement['source'] } : null;
  }

  async openAt(doctorId: string, at: Date): Promise<boolean> {
    const [r] = await this.handle.db
      .select({ id: entitlements.id })
      .from(entitlements)
      .where(
        and(eq(entitlements.doctorId, doctorId), inArray(entitlements.status, [...OPEN_STATUSES, 'expired']), lte(entitlements.periodStart, startedBy(at)), gt(entitlements.periodEnd, at)),
      )
      .limit(1);
    return !!r;
  }

  async paidAhead(doctorId: string, now: Date): Promise<PaidPlan[]> {
    const rows = await this.handle.db
      .select({ plan: entitlements.plan, source: entitlements.source, store: entitlements.store, status: entitlements.status, willRenew: entitlements.willRenew, periodStart: entitlements.periodStart, periodEnd: entitlements.periodEnd })
      .from(entitlements)
      .where(and(eq(entitlements.doctorId, doctorId), inArray(entitlements.status, [...OPEN_STATUSES]), gt(entitlements.periodEnd, now)));
    return rows.map((r) => ({ ...r, source: r.source as PaidPlan['source'], store: r.store as PaidPlan['store'], status: r.status as PaidPlan['status'] }));
  }

  async renewingStore(doctorId: string, now: Date): Promise<boolean> {
    const [r] = await this.handle.db
      .select({ id: entitlements.id })
      .from(entitlements)
      .where(
        and(
          eq(entitlements.doctorId, doctorId),
          eq(entitlements.source, 'store'),
          eq(entitlements.status, 'active'),
          eq(entitlements.willRenew, true),
          lte(entitlements.periodStart, startedBy(now)),
          gt(entitlements.periodEnd, now),
        ),
      )
      .limit(1);
    return !!r;
  }

  async createCheckout(c: { orderId: string; doctorId: string; plan: string; amountPaise: number; currency: string; provider: string }): Promise<void> {
    await this.handle.db.insert(checkouts).values(c);
  }

  async checkout(orderId: string): Promise<StoredCheckout | null> {
    const [r] = await this.handle.db.select(CHECKOUT_COLUMNS).from(checkouts).where(eq(checkouts.orderId, orderId)).limit(1);
    return r ? asCheckout(r) : null;
  }

  async reusableCheckout(doctorId: string, plan: string, amountPaise: number, since: Date): Promise<StoredCheckout | null> {
    const [r] = await this.handle.db
      .select(CHECKOUT_COLUMNS)
      .from(checkouts)
      .where(and(eq(checkouts.doctorId, doctorId), eq(checkouts.plan, plan), eq(checkouts.amountPaise, amountPaise), eq(checkouts.status, 'open'), gte(checkouts.createdAt, since)))
      .orderBy(desc(checkouts.createdAt))
      .limit(1);
    return r ? asCheckout(r) : null;
  }

  async checkoutsSince(doctorId: string, since: Date): Promise<number> {
    const [r] = await this.handle.db
      .select({ n: count() })
      .from(checkouts)
      .where(and(eq(checkouts.doctorId, doctorId), gte(checkouts.createdAt, since)));
    return r?.n ?? 0;
  }

  async hasPending(doctorId: string, since: Date): Promise<boolean> {
    const [r] = await this.handle.db
      .select({ orderId: checkouts.orderId })
      .from(checkouts)
      .where(and(eq(checkouts.doctorId, doctorId), eq(checkouts.status, 'pending'), gte(checkouts.updatedAt, since)))
      .limit(1);
    return !!r;
  }

  grantWeb(input: { orderId: string; paymentId: string; period: 'month' | 'year'; now: Date; event?: RecordedEvent; doctorGone?: boolean }): Promise<Applied<WebGrant>> {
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
        // Paid before. By another payment than this one: a second charge of the same order, said so for the refund.
        const outcome = c.paymentId !== null && c.paymentId !== input.paymentId ? 'already_other' : 'already';
        await setOutcome(tx, input.event, outcome);
        return outcome;
      }
      // The account is gone: the money did arrive (the order is paid, so a refund finds it), but no plan opens.
      if (input.doctorGone) {
        await setOutcome(tx, input.event, 'erased');
        return 'erased';
      }
      const { start, end, anchorDay } = webPeriod(input.now, await tail(tx, c.doctorId, input.now), input.period);
      await tx.insert(entitlements).values({
        doctorId: c.doctorId,
        plan: c.plan,
        status: 'active',
        periodStart: start,
        periodEnd: end,
        source: 'web',
        externalRef: c.orderId,
        willRenew: false,
        anchorDay,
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

  reverseWeb(input: { orderId: string | null; paymentId: string | null; full: boolean; now: Date; event: RecordedEvent }): Promise<Applied<Reversal>> {
    return this.handle.db.transaction(async (tx) => {
      if (!(await firstTime(tx, input.event, 'received'))) return 'duplicate';
      const [c] = input.paymentId ? await tx.select().from(checkouts).where(eq(checkouts.paymentId, input.paymentId)).limit(1) : [];
      if (!c) {
        // Another payment of a known order (a failed attempt refunded, a duplicate payment) ends nothing.
        const [known] = input.orderId ? await tx.select({ orderId: checkouts.orderId }).from(checkouts).where(eq(checkouts.orderId, input.orderId)).limit(1) : [];
        const outcome = known ? 'other_payment' : 'unknown_order';
        await setOutcome(tx, input.event, outcome);
        return outcome;
      }
      if (!input.full) {
        await setOutcome(tx, input.event, 'partial_refund');
        return 'partial_refund';
      }
      await lock(tx, c.doctorId);
      await tx.update(checkouts).set({ status: 'refunded', updatedAt: input.now }).where(eq(checkouts.orderId, c.orderId));
      const [e] = await tx.select().from(entitlements).where(and(eq(entitlements.source, 'web'), eq(entitlements.externalRef, c.orderId))).limit(1);
      if (e && (OPEN_STATUSES as readonly string[]).includes(e.status)) {
        // Ends now; a plan queued to start later ends before it starts. Its anchor day follows its new end (review M1).
        const cut = Math.max(e.periodStart.getTime(), input.now.getTime());
        const newEnd = new Date(Math.min(e.periodEnd.getTime(), cut));
        await tx
          .update(entitlements)
          .set({ status: 'refunded', periodEnd: newEnd, willRenew: false, anchorDay: newEnd.getUTCDate(), updatedAt: input.now })
          .where(eq(entitlements.id, e.id));
        await shiftQueue(tx, c.doctorId, e.id, newEnd, e.periodEnd, input.now);
      }
      await setOutcome(tx, input.event, 'ended');
      return 'ended';
    });
  }

  record(event: RecordedEvent, outcome: string): Promise<Applied<'recorded'>> {
    return this.handle.db.transaction(async (tx) => ((await firstTime(tx, event, outcome)) ? 'recorded' : 'duplicate'));
  }

  async storeOwner(ref: string): Promise<string | null> {
    const [r] = await this.handle.db.select({ doctorId: entitlements.doctorId }).from(entitlements).where(and(eq(entitlements.source, 'store'), eq(entitlements.externalRef, ref))).limit(1);
    return r?.doctorId ?? null;
  }

  applyStore(event: StoreEvent, plan: string | null, now: Date, record: RecordedEvent, ownerGone = false): Promise<Applied<string>> {
    const doctorId = event.doctorId!;
    const ref = event.ref!;
    return this.handle.db.transaction(async (tx) => {
      if (!(await firstTime(tx, record, 'received'))) return 'duplicate';
      const owner = async () =>
        (await tx.select({ doctorId: entitlements.doctorId }).from(entitlements).where(and(eq(entitlements.source, 'store'), eq(entitlements.externalRef, ref))).limit(1))[0]?.doctorId;
      // The event's doctor and the plan's owner (a transfer may have moved it), in one order, as `transferStore` does.
      for (const d of [...new Set([doctorId, (await owner()) ?? doctorId])].sort()) await lock(tx, d);
      const [row] = await tx.select().from(entitlements).where(and(eq(entitlements.source, 'store'), eq(entitlements.externalRef, ref))).limit(1);
      const current = row ? { ...row, status: row.status as EntitlementStatus, store: row.store as StoreName | null } : null;
      const r = applyStoreEvent(current, event, plan, now);
      if (r.change === 'none') {
        await setOutcome(tx, record, r.why);
        return r.why;
      }
      // Only a TRANSFER moves a plan between doctors: an event naming another doctor never takes it back (review L3).
      if (row) await tx.update(entitlements).set({ ...r.next, updatedAt: now }).where(eq(entitlements.id, row.id));
      else await tx.insert(entitlements).values({ doctorId, ...r.next, updatedAt: now, source: 'store', externalRef: ref, createdAt: now });
      // Written for an account that is gone too: it opens nothing for anybody, and a transfer can move it (PR 71 review M1).
      const outcome = !row && ownerGone ? 'erased' : r.outcome;
      await setOutcome(tx, record, outcome);
      return outcome;
    });
  }

  transferStore(from: string[], to: string, at: Date, now: Date, record: RecordedEvent): Promise<Applied<'transferred' | 'nothing_to_transfer'>> {
    const sources = from.filter((d) => d !== to);
    return this.handle.db.transaction(async (tx) => {
      if (!(await firstTime(tx, record, 'received'))) return 'duplicate';
      // Every doctor's lock, in one order, so two transfers cannot deadlock.
      for (const d of [...new Set([...sources, to])].sort()) await lock(tx, d);
      const moved = sources.length
        ? await tx
            .update(entitlements)
            // The transfer is the plan's latest event: an older event for the old doctor arriving late is stale (review L3).
            .set({ doctorId: to, lastEventAt: sql`greatest(${entitlements.lastEventAt}, ${at.toISOString()}::timestamptz)`, updatedAt: now })
            .where(and(eq(entitlements.source, 'store'), inArray(entitlements.doctorId, sources)))
            .returning({ id: entitlements.id })
        : [];
      const outcome = moved.length ? 'transferred' : 'nothing_to_transfer';
      await setOutcome(tx, record, outcome);
      return outcome;
    });
  }
}
