import type { PlanPeriod } from '@skillrx/contracts';
import type { PaidPlan } from '../domain/account-plan';
import type { ActiveEntitlement } from '../domain/model';
import type { EventSummary, StoreEvent } from '../domain/subscription';

/**
 * A webhook event to record once per (provider, event id). `payload` is the adapter's summary of it (ids, amounts,
 * times, statuses), never the vendor's body: the record is kept after the doctor's account is deleted.
 */
export interface RecordedEvent {
  provider: 'razorpay' | 'dev' | 'revenuecat';
  eventId: string;
  type: string;
  doctorId: string | null;
  ref: string | null;
  payload: EventSummary;
}

export interface StoredCheckout {
  orderId: string;
  doctorId: string;
  plan: string;
  amountPaise: number;
  currency: string;
  provider: string;
  status: 'open' | 'pending' | 'paid' | 'failed' | 'refunded';
  /** The payment that paid it (set when it moved to paid). */
  paymentId: string | null;
  createdAt: Date;
}

/** What a refund or a lost dispute did: the plan ended, or not (a partial refund, another payment of the order). */
export type Reversal = 'ended' | 'partial_refund' | 'other_payment' | 'unknown_order';

/**
 * What a proof of payment did to its order. `erased`: paid, but the doctor's account is gone, so no plan was opened.
 * `already_other`: the order was paid before by another payment, so this one is a second charge.
 */
export type WebGrant = 'granted' | 'already' | 'already_other' | 'unknown_order' | 'erased';

/** `duplicate`: the event was recorded before, so nothing was applied again. */
export type Applied<T extends string> = T | 'duplicate';

/**
 * Port: doctors' plans and how they were paid for. Every write that grants, extends or ends a plan runs in one
 * transaction under the doctor's lock, and records its webhook event (if any) in the same transaction, so a
 * redelivered event or a second proof of the same payment applies once.
 */
export interface Entitlements {
  /**
   * The doctor's open plan at `now` (active or cancelled, started, period not over), the one lasting longest; or null.
   * A plan bought to start after another is not open before it starts (review L6).
   */
  active(doctorId: string, now: Date): Promise<ActiveEntitlement | null>;
  /**
   * True when a plan of the doctor covered the moment `at` (R1-25 P4 review M2): judged by its period, not its status
   * now, so a store plan that lapsed (`expired`) after `at` still covers it; an expiry or refund cuts the period to its
   * real end. A refunded plan covers nothing: its money came back. For offline listening only; "now" is `active`.
   */
  openAt(doctorId: string, at: Date): Promise<boolean>;
  /** Every plan of the doctor that is paid for and not over at `now`: running, or bought to start later. */
  paidAhead(doctorId: string, now: Date): Promise<PaidPlan[]>;
  /** True when a store plan is open now and will renew (a web purchase would pay twice, review L7). */
  renewingStore(doctorId: string, now: Date): Promise<boolean>;

  createCheckout(c: { orderId: string; doctorId: string; plan: string; amountPaise: number; currency: string; provider: string }): Promise<void>;
  checkout(orderId: string): Promise<StoredCheckout | null>;
  /** The doctor's latest open checkout for this plan at this price, created at or after `since` (reused, review L10). */
  reusableCheckout(doctorId: string, plan: string, amountPaise: number, since: Date): Promise<StoredCheckout | null>;
  /** How many checkouts the doctor created at or after `since` (the throttle, review L10). */
  checkoutsSince(doctorId: string, since: Date): Promise<number>;
  /** True when one of the doctor's checkouts was reported in progress (pending) within `since`. */
  hasPending(doctorId: string, since: Date): Promise<boolean>;

  /**
   * Marks the order paid and grants its plan for one `period` from `now` (or from the end of the doctor's open plans,
   * on their anchor day), once. Called only for a captured payment: `already` when the order was paid before (by the checkout's result or the webhook, whichever came first).
   * `already_other` when it was paid by a different payment than this one (money taken twice). `doctorGone` (the
   * account no longer exists): the order is still marked paid, because the money did arrive, but no plan is written;
   * `erased`.
   */
  grantWeb(input: { orderId: string; paymentId: string; period: PlanPeriod; now: Date; event?: RecordedEvent; doctorGone?: boolean }): Promise<Applied<WebGrant>>;
  /** A payment in progress or failed. Never moves a paid order back. */
  markCheckout(input: { orderId: string; status: 'pending' | 'failed'; event?: RecordedEvent }): Promise<Applied<'updated' | 'unchanged'>>;
  /**
   * A processed refund or a lost dispute of the payment that paid an order: its plan ends now, and web plans queued after
   * it move earlier by what was taken off. Only when the payment is the order's paying payment and (a refund) in full;
   * a partial refund, or a refund of another payment of the order, is recorded and changes nothing (review M1, M2).
   */
  reverseWeb(input: { orderId: string | null; paymentId: string | null; full: boolean; now: Date; event: RecordedEvent }): Promise<Applied<Reversal>>;
  /** Records an event that changes nothing (a type we do not act on). */
  record(event: RecordedEvent, outcome: string): Promise<Applied<'recorded'>>;

  /** The doctor who holds the store subscription `ref` (a transfer may have moved it); null when we hold none. */
  storeOwner(ref: string): Promise<string | null>;
  /**
   * Applies a store event to the subscription it names (domain/subscription.ts `applyStoreEvent`), once. `ownerGone`
   * (the doctor it is, or would be, held for has no account): the subscription is written and kept true to the store
   * all the same. It is the record of what the store charges, it opens nothing for anybody (no one can sign in as
   * that id again), and a transfer to the person's new account moves it as it stands. Only the outcome differs: a
   * subscription first written for such an id is `erased`, not `granted`.
   */
  applyStore(event: StoreEvent, plan: string | null, now: Date, record: RecordedEvent, ownerGone?: boolean): Promise<Applied<string>>;
  /**
   * The store moved purchases between app users: the store plans of `from` now belong to `to`, under every lock (review
   * M5), with the transfer's time `at` as their last event, so an older event for `from` is stale. Nothing else moves a
   * store plan between doctors (review L3).
   */
  transferStore(from: string[], to: string, at: Date, now: Date, record: RecordedEvent): Promise<Applied<'transferred' | 'nothing_to_transfer'>>;
}
export const ENTITLEMENTS = Symbol('ENTITLEMENTS');
