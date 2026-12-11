import type { PlanPeriod } from '@skillrx/contracts';
import type { ActiveEntitlement } from '../domain/model';
import type { StoreEvent } from '../domain/subscription';

/** A webhook event to record once per (provider, event id), with the vendor's payload as it came. */
export interface RecordedEvent {
  provider: 'razorpay' | 'dev' | 'revenuecat';
  eventId: string;
  type: string;
  doctorId: string | null;
  ref: string | null;
  payload: unknown;
}

export interface StoredCheckout {
  orderId: string;
  doctorId: string;
  plan: string;
  amountPaise: number;
  status: 'open' | 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: Date;
}

/** `duplicate`: the event was recorded before, so nothing was applied again. */
export type Applied<T extends string> = T | 'duplicate';

/**
 * Port: doctors' plans and how they were paid for. Every write that grants, extends or ends a plan runs in one
 * transaction under the doctor's lock, and records its webhook event (if any) in the same transaction, so a
 * redelivered event or a second proof of the same payment applies once.
 */
export interface Entitlements {
  /** The doctor's open plan at `now` (active or cancelled, period not over), the one lasting longest; or null. */
  active(doctorId: string, now: Date): Promise<ActiveEntitlement | null>;

  createCheckout(c: { orderId: string; doctorId: string; plan: string; amountPaise: number; currency: string; provider: string }): Promise<void>;
  checkout(orderId: string): Promise<StoredCheckout | null>;
  /** True when one of the doctor's checkouts was reported in progress (pending) within `since`. */
  hasPending(doctorId: string, since: Date): Promise<boolean>;

  /**
   * Marks the order paid and grants its plan for one `period` from `now` (or from the end of the doctor's open plan),
   * once: `already` when the order was paid before (by the checkout's result or the webhook, whichever came first).
   */
  grantWeb(input: { orderId: string; paymentId: string; period: PlanPeriod; now: Date; event?: RecordedEvent }): Promise<Applied<'granted' | 'already' | 'unknown_order'>>;
  /** A payment in progress or failed. Never moves a paid order back. */
  markCheckout(input: { orderId: string; status: 'pending' | 'failed'; event?: RecordedEvent }): Promise<Applied<'updated' | 'unchanged'>>;
  /** A refund or a chargeback: the order's plan ends now. Found by the order or, failing that, by the payment id. */
  refundWeb(input: { orderId: string | null; paymentId: string | null; now: Date; event: RecordedEvent }): Promise<Applied<'ended' | 'unknown_order'>>;
  /** Records an event that changes nothing (a type we do not act on). */
  record(event: RecordedEvent, outcome: string): Promise<Applied<'recorded'>>;

  /** Applies a store event to the subscription it names (domain/subscription.ts `applyStoreEvent`), once. */
  applyStore(event: StoreEvent, plan: string | null, now: Date, record: RecordedEvent): Promise<Applied<string>>;
}
export const ENTITLEMENTS = Symbol('ENTITLEMENTS');
