import { z } from 'zod';
import { route } from './route';

/**
 * Subscribing (spine step 13, R1-09; ADR-0005). The server is the only authority on entitlements: the app opens a
 * checkout the server created, hands back what the payment gateway returned, and the server checks its signature
 * before it grants anything. Store purchases (App Store, Google Play) reach the server only through the store's
 * webhook. Amounts are in paise; the plan's price is the server's, never the app's.
 */

/** Where an entitlement came from: a store purchase, web checkout, or a grant by support. */
export const EntitlementSource = z.enum(['store', 'web', 'grant']);
export type EntitlementSource = z.infer<typeof EntitlementSource>;

export const Entitlement = z.object({
  /** True while the plan is open: paid (or cancelled but not yet ended) and its period not over. */
  active: z.boolean(),
  /** The configured plan id ('yearly', 'monthly'), or null with no plan. */
  plan: z.string().nullable(),
  /** The plan's name ("Yearly"), for "You're on Yearly". */
  planName: z.string().nullable(),
  periodEnd: z.iso.datetime().nullable(),
  source: EntitlementSource.nullable(),
  /**
   * True when the plan renews by itself at `periodEnd` (a store subscription not cancelled). False for a web plan,
   * which is paid once per period, and for a cancelled one (open until `periodEnd`).
   */
  willRenew: z.boolean(),
  /**
   * Which store bills the plan (Me's "Your plan" row, D-83): null for a web plan or a grant, and for a store plan
   * bought before the store was recorded. The server always sends it (R1-180); optional only for older builds' types.
   */
  store: z.enum(['app_store', 'play_store']).nullable().optional(),
  /**
   * The last moment that is paid for. Unlike `periodEnd` (the open plan's own end), plans queued one after another
   * are one answer, with the last one's end, as on the delete screen. Null with no plan. Always sent (R1-180).
   */
  paidUntil: z.iso.datetime().nullable().optional(),
});
export type Entitlement = z.infer<typeof Entitlement>;

export const EntitlementResponse = z.object({
  entitlement: Entitlement,
  /** A web payment the gateway reported as still in progress (a UPI payment waiting for the bank), not yet granted. */
  pending: z.boolean(),
});
export type EntitlementResponse = z.infer<typeof EntitlementResponse>;

export const CheckoutBody = z.object({ planId: z.string().min(1).max(40) }).strict();
export type CheckoutBody = z.infer<typeof CheckoutBody>;

/**
 * A web checkout the server created for one plan. `provider` names the gateway the app's web checkout opens:
 * `razorpay` (its checkout script at `scriptUrl`, opened with `keyId` and `orderId`), or `dev` (a local-only gateway
 * for development and tests, which settles at once with `dev`'s payment id and signature). Nothing is prefilled.
 */
export const CheckoutSession = z.object({
  provider: z.enum(['razorpay', 'dev']),
  orderId: z.string().min(1).max(80),
  planId: z.string(),
  planName: z.string(),
  amountPaise: z.number().int().positive(),
  currency: z.literal('INR'),
  /** The gateway's public key id (safe to show; the secret never leaves the server). */
  keyId: z.string(),
  scriptUrl: z.url().nullable(),
  /** The name and line the checkout shows. */
  name: z.string(),
  description: z.string(),
  dev: z.object({ paymentId: z.string(), signature: z.string() }).nullable(),
});
export type CheckoutSession = z.infer<typeof CheckoutSession>;

export const CheckoutResponse = z.object({ checkout: CheckoutSession });
export type CheckoutResponse = z.infer<typeof CheckoutResponse>;

/** What the gateway's checkout returned on success. The server checks the signature with its secret. */
export const VerifyPaymentBody = z
  .object({ orderId: z.string().min(1).max(80), paymentId: z.string().min(1).max(80), signature: z.string().min(1).max(200) })
  .strict();
export type VerifyPaymentBody = z.infer<typeof VerifyPaymentBody>;

/**
 * A checkout's state as the server knows it (and, while open, as it asks the gateway): `paid` (granted), `pending`
 * (a payment is in progress, such as UPI waiting for the bank), `failed`, or `open` (nothing paid: the doctor closed
 * the checkout).
 */
export const CheckoutStatus = z.enum(['open', 'pending', 'paid', 'failed']);
export type CheckoutStatus = z.infer<typeof CheckoutStatus>;

export const CheckoutStatusResponse = z.object({ status: CheckoutStatus, entitlement: Entitlement });
export type CheckoutStatusResponse = z.infer<typeof CheckoutStatusResponse>;

export const WebhookResponse = z.object({ received: z.literal(true) });

const OrderOnly = z.object({ orderId: z.string().min(1).max(80) }).strict();

export const checkoutRoutes = {
  entitlement: route({ method: 'GET', path: '/v1/billing/entitlement', response: EntitlementResponse, auth: true }),
  checkout: route({ method: 'POST', path: '/v1/billing/checkout', body: CheckoutBody, response: CheckoutResponse, auth: true }),
  verifyPayment: route({ method: 'POST', path: '/v1/billing/checkout/verify', body: VerifyPaymentBody, response: EntitlementResponse, auth: true }),
  checkoutStatus: route({ method: 'GET', path: '/v1/billing/checkout/:orderId', params: OrderOnly, response: CheckoutStatusResponse, auth: true }),
  /** Signed by the gateway over the raw body (header); never called by the app. */
  paymentWebhook: route({ method: 'POST', path: '/v1/billing/webhooks/razorpay', body: z.unknown(), response: WebhookResponse, rawBody: true }),
  /** Authenticated by the shared secret in the Authorization header; never called by the app. */
  storeWebhook: route({ method: 'POST', path: '/v1/billing/webhooks/revenuecat', body: z.unknown(), response: WebhookResponse }),
} as const;
