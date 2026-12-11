import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { PAYMENTS, STORE_ENTITLEMENTS, type PaymentsPort, type StoreEntitlementsPort } from '../modules/billing';
import { log } from '../platform/log';
import { DevPaymentsAdapter } from './dev/dev-payments.adapter';
import { RazorpayPaymentsAdapter } from './razorpay/razorpay-payments.adapter';
import { RevenueCatWebhookAdapter } from './revenuecat/revenuecat-webhook.adapter';

/**
 * Razorpay when its key id and secret are set (placeholders count as unset, env.ts); else the dev gateway when
 * DEV_CHECKOUT is on (env.ts allows it only locally); else none, and checkout is honestly unavailable.
 */
export function paymentsFor(env: Env): PaymentsPort | null {
  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
    if (!env.RAZORPAY_WEBHOOK_SECRET) log.warn('RAZORPAY_WEBHOOK_UNSET', 'RAZORPAY_WEBHOOK_SECRET unset: payment webhooks are refused');
    return new RazorpayPaymentsAdapter({ keyId: env.RAZORPAY_KEY_ID, keySecret: env.RAZORPAY_KEY_SECRET, webhookSecret: env.RAZORPAY_WEBHOOK_SECRET ?? null });
  }
  if (env.DEV_CHECKOUT && env.APP_ENV === 'local') {
    log.warn('DEV_CHECKOUT_ACTIVE', 'web checkout uses the local dev gateway');
    return new DevPaymentsAdapter();
  }
  return null;
}

export const storeEntitlementsFor = (env: Env): StoreEntitlementsPort | null =>
  env.REVENUECAT_WEBHOOK_SECRET ? new RevenueCatWebhookAdapter(env.REVENUECAT_WEBHOOK_SECRET) : null;

export const paymentsProvider: Provider = { provide: PAYMENTS, inject: [ENV], useFactory: paymentsFor };
export const storeEntitlementsProvider: Provider = { provide: STORE_ENTITLEMENTS, inject: [ENV], useFactory: storeEntitlementsFor };
