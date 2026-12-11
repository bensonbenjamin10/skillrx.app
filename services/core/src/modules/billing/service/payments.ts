import type { CheckoutSession } from '@skillrx/contracts';
import type { PaymentEvent, StoreEvent } from '../domain/subscription';

/**
 * Port: web checkout (ADR-0005). The Razorpay adapter implements it (adapters/razorpay); the dev gateway implements it
 * locally and in the integration tests (adapters/dev). The vendor's signatures are checked inside the adapter with our
 * secrets; billing sees only our words.
 */
export interface PaymentsPort {
  /** Creates a one-time order for `amountPaise`, tagged with our receipt and the doctor (for the gateway's records). */
  createOrder(input: { amountPaise: number; receipt: string; doctorId: string; planId: string }): Promise<OrderCreated>;
  /** True when the checkout result's signature is the gateway's for this order and payment. Never throws. */
  verifyPayment(input: { orderId: string; paymentId: string; signature: string }): boolean;
  /** The webhook's event when its signature over the raw body is the gateway's; null when it is not. Never throws. */
  parseWebhook(rawBody: Buffer, headers: Record<string, string | string[] | undefined>): PaymentEvent | null;
  /** The order as the gateway sees it now: a payment in progress, paid (with its id), failed, or nothing yet. */
  orderStatus(orderId: string): Promise<{ status: 'open' | 'pending' | 'failed' } | { status: 'paid'; paymentId: string }>;
}

/** What the app needs to open the gateway's checkout for the order (the plan's names are added by billing). */
export type OrderCreated = Pick<CheckoutSession, 'provider' | 'orderId' | 'keyId' | 'scriptUrl' | 'dev' | 'amountPaise' | 'currency'>;

/** Null when web checkout is not configured: `checkoutAvailable` is false and POST /v1/billing/checkout is refused. */
export const PAYMENTS = Symbol('PAYMENTS');

/**
 * Port: store subscriptions (App Store, Google Play) reported by the store's webhook (RevenueCat, adapters/revenuecat).
 * The adapter checks the webhook's shared secret and maps the vendor's event to ours.
 */
export interface StoreEntitlementsPort {
  /** The event, or null when the request is not the store's (wrong secret) or not an event. Never throws. */
  parseWebhook(body: unknown, headers: Record<string, string | string[] | undefined>): StoreEvent | null;
}

/** Null when the store webhook is not configured: it refuses every request. */
export const STORE_ENTITLEMENTS = Symbol('STORE_ENTITLEMENTS');
