import type { CheckoutSession } from '@skillrx/contracts';

/** What the gateway's checkout came to. `dismissed`: the doctor closed it (cancelled, or a UPI payment still waiting). */
export type PayOutcome =
  | { kind: 'paid'; orderId: string; paymentId: string; signature: string }
  /** The doctor tried and the payment failed, then closed the checkout. */
  | { kind: 'failed' }
  | { kind: 'dismissed' };

/**
 * The app's port onto a payment checkout (ADR-0005: vendors behind a port we own). The web adapter (gateway.ts) opens
 * the checkout the server created (Razorpay's script from the URL the server sends, or the local dev gateway); the
 * native one (gateway.native.ts) has none yet: store purchase needs RevenueCat's native SDK, which is not in this app.
 */
export interface CheckoutGateway {
  /** False where this app cannot take a payment yet: the plans show "Checkout opens soon". */
  readonly supported: boolean;
  /** Opens the checkout and resolves once it is closed. Never throws (a script that fails to load is `failed`). */
  pay(session: CheckoutSession): Promise<PayOutcome>;
}
