import type { PlanPeriod } from '@skillrx/contracts';

/**
 * Plans in time (R1-09, ADR-0005). Pure: what a purchase, a renewal, a cancellation or a refund does to a doctor's
 * entitlement. The repository applies these inside one transaction; adapters turn a vendor's event into a StoreEvent.
 */

export type EntitlementStatus = 'active' | 'cancelled' | 'expired' | 'refunded';

/** Statuses that keep a plan open until its period ends: cancelled means "will not renew", not "ended". */
export const OPEN_STATUSES: readonly EntitlementStatus[] = ['active', 'cancelled'];

/**
 * `start` plus one period, in calendar months (UTC), on the anchor day of the month (the day the plans began; `start`'s
 * day when none), clamped to the month's last day: 31 Jan + 1 month is 28 (or 29) Feb, and with anchor 31 the next
 * month runs 28 Feb to 31 Mar (review L11). The time of day is kept.
 */
export function addPeriod(start: Date, period: PlanPeriod, anchorDay: number = start.getUTCDate()): Date {
  const months = period === 'year' ? 12 : 1;
  const y = start.getUTCFullYear();
  const m = start.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const d = new Date(start);
  d.setUTCDate(1);
  d.setUTCFullYear(y, m, Math.min(anchorDay, lastDay));
  return d;
}

/** The end of the doctor's queue of open plans (the latest end) and the anchor day it runs on. */
export interface PlanTail {
  end: Date;
  anchorDay: number | null;
}

/**
 * A web purchase's period. It starts now, or when the doctor's open plans end if that is later, so paying again
 * before the end queues the plan after them rather than overlapping (a renewal by hand), on the same anchor day. The
 * anchor is kept only while the tail's end falls on it (clamped to its month: anchor 31 ends 28 Feb); a tail that ends
 * on another day (a plan moved earlier by a refund, or a store plan) anchors on its own end's day, so the new period
 * is one whole period, never a few days or two months (review round 2, M1).
 */
export function webPeriod(now: Date, tail: PlanTail | null, period: PlanPeriod): { start: Date; end: Date; anchorDay: number } {
  const queued = !!tail && tail.end > now;
  const start = queued ? tail.end : now;
  const anchorDay = queued && tail.anchorDay !== null && onAnchor(tail.end, tail.anchorDay) ? tail.anchorDay : start.getUTCDate();
  return { start, end: addPeriod(start, period, anchorDay), anchorDay };
}

/** True when `d` falls on `anchorDay` of its month, clamped to the month's last day. */
function onAnchor(d: Date, anchorDay: number): boolean {
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  return d.getUTCDate() === Math.min(anchorDay, lastDay);
}

/** A store event in our words. The store adapter maps the vendor's types to these kinds. */
export type StoreEventKind =
  | 'purchase'
  | 'renewal'
  | 'product_change'
  | 'uncancel'
  | 'cancel'
  | 'refund'
  | 'expire'
  | 'billing_issue'
  /** The store moved the purchases from one app user to another (a restore on a new account). */
  | 'transfer'
  | 'ignored';

/**
 * What is kept of a vendor's webhook event (`billing.payment_events.payload`): a flat, fixed set of fields chosen by
 * the adapter, enough to settle a dispute with the gateway or the store (ids, amounts, times, statuses). Never a
 * person's contact, email, payment instrument, app user ids or attributes: the record outlives the account.
 */
export type EventSummary = Record<string, string | number | boolean | null>;

/** The store a subscription was bought in (the doctor cancels it there); null when the event does not say. */
export type StoreName = 'app_store' | 'play_store';

export interface StoreEvent {
  /** The store's event id: a redelivery has the same one and is applied once. */
  eventId: string;
  /** The vendor's own name for the event, kept for the record. */
  type: string;
  kind: StoreEventKind;
  /** Our doctor id (the store's app user id), or null when the event names no doctor of ours (an anonymous buyer). */
  doctorId: string | null;
  /** The store product, mapped to a plan by configuration. */
  productId: string | null;
  /** The subscription's identity across renewals (the original transaction). */
  ref: string | null;
  /** When the current period ends, as the store says. */
  periodEnd: Date | null;
  /** When the event happened. */
  at: Date;
  /** A sandbox (test) purchase: never applied in production (review M4). */
  sandbox: boolean;
  /** A transfer's app user ids, from and to (empty for every other kind). */
  transferredFrom: string[];
  transferredTo: string[];
  /** Which store the subscription is in, when the event says (kept on the plan). */
  store: StoreName | null;
  /** What is recorded of the event (never the vendor's body). */
  summary: EventSummary;
}

/** An entitlement as the store events see it. */
export interface StoreEntitlement {
  plan: string;
  status: EntitlementStatus;
  periodStart: Date;
  periodEnd: Date;
  willRenew: boolean;
  lastEventAt: Date | null;
  store: StoreName | null;
}

export type StoreOutcome =
  | { change: 'none'; why: 'ignored' | 'stale' | 'unknown_subscription' | 'no_period' | 'unknown_product' }
  | { change: 'write'; next: StoreEntitlement; outcome: 'granted' | 'extended' | 'updated' | 'cancelled' | 'ended' };

/**
 * What a store event does to the entitlement it names (`current`, or none yet). An event older than the last one
 * applied changes nothing (stores redeliver and reorder). A purchase, renewal, product change or uncancellation opens
 * the plan to the store's period end (never shortening it); a cancellation keeps it open until then, without renewal;
 * a refund (a cancellation by the store's support) or an expiration ends it now. A billing issue changes nothing: the
 * store's grace period is its period end, and an expiration follows if payment never recovers.
 */
export function applyStoreEvent(current: StoreEntitlement | null, e: StoreEvent, plan: string | null, now: Date): StoreOutcome {
  if (e.kind === 'ignored' || e.kind === 'billing_issue' || e.kind === 'transfer') return { change: 'none', why: 'ignored' };
  if (current?.lastEventAt && e.at < current.lastEventAt) return { change: 'none', why: 'stale' };
  const opens = e.kind === 'purchase' || e.kind === 'renewal' || e.kind === 'product_change' || e.kind === 'uncancel';
  if (opens) {
    // A product not in the plans configuration opens nothing (review L9): the event is recorded, never guessed at.
    if (!plan) return { change: 'none', why: 'unknown_product' };
    const end = laterOf(current?.periodEnd ?? null, e.periodEnd);
    if (!end) return { change: 'none', why: 'no_period' };
    const next: StoreEntitlement = {
      plan,
      status: 'active',
      periodStart: current?.periodStart ?? e.at,
      periodEnd: end,
      willRenew: true,
      lastEventAt: e.at,
      store: e.store ?? current?.store ?? null,
    };
    const outcome = !current ? 'granted' : end > current.periodEnd ? 'extended' : 'updated';
    return { change: 'write', next, outcome };
  }
  if (!current) return { change: 'none', why: 'unknown_subscription' };
  if (e.kind === 'cancel') return { change: 'write', next: { ...current, status: 'cancelled', willRenew: false, lastEventAt: e.at }, outcome: 'cancelled' };
  // refund or expire: ends now (an expiration's own time if the store gives an earlier end).
  const endAt = e.kind === 'expire' && e.periodEnd && e.periodEnd < now ? e.periodEnd : now;
  const end = endAt < current.periodEnd ? endAt : current.periodEnd;
  return {
    change: 'write',
    next: { ...current, status: e.kind === 'refund' ? 'refunded' : 'expired', periodEnd: end, willRenew: false, lastEventAt: e.at },
    outcome: 'ended',
  };
}

const laterOf = (a: Date | null, b: Date | null): Date | null => (a && b ? (a > b ? a : b) : (a ?? b));

/**
 * A web payment event in our words (the payment adapter maps the gateway's events to these). `paid` is a captured
 * payment; `refund` a processed refund; `dispute_lost` a chargeback the gateway decided against us. A dispute opened
 * or won, and a refund only created, are recorded and change nothing (review M1, M2).
 */
export type PaymentEventKind = 'paid' | 'failed' | 'refund' | 'dispute_lost' | 'ignored';

export interface PaymentEvent {
  eventId: string;
  type: string;
  kind: PaymentEventKind;
  orderId: string | null;
  paymentId: string | null;
  /** A refund: true when the payment is refunded in full (amount refunded reaches the amount). */
  fullRefund: boolean;
  /** What is recorded of the event (never the vendor's body). */
  summary: EventSummary;
}
