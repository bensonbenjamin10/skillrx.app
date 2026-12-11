import { randomUUID } from 'node:crypto';
import type { OrderCreated, PaymentEvent, PaymentsPort } from '../../modules/billing';
import { parsePaymentWebhook, paymentSignatureValid, signPayment } from '../razorpay/signatures';

/** The dev gateway's secret, public on purpose: the gateway exists only with APP_ENV=local (env.ts refuses it elsewhere). */
export const DEV_PAYMENTS_SECRET = 'dev-checkout-secret';

/**
 * A local gateway for development and the integration tests (DEV_CHECKOUT=true, APP_ENV=local only). It speaks
 * Razorpay's protocol with a dev secret: orders are made here, the checkout settles at once with a payment id and its
 * real HMAC signature (handed to the app in `dev`, as a gateway's checkout would), and webhooks are signed the same
 * way. `settle` lets a test say what the gateway holds for an order (a UPI payment in progress, a failure).
 */
export class DevPaymentsAdapter implements PaymentsPort {
  private readonly held = new Map<string, { status: 'open' | 'pending' | 'failed' } | { status: 'paid'; paymentId: string }>();

  createOrder(input: { amountPaise: number }): Promise<OrderCreated> {
    const orderId = `order_dev_${randomUUID().replace(/-/g, '').slice(0, 14)}`;
    const paymentId = `pay_dev_${randomUUID().replace(/-/g, '').slice(0, 14)}`;
    return Promise.resolve({
      provider: 'dev',
      orderId,
      keyId: 'dev',
      scriptUrl: null,
      dev: { paymentId, signature: signPayment(DEV_PAYMENTS_SECRET, orderId, paymentId) },
      amountPaise: input.amountPaise,
      currency: 'INR',
    });
  }

  verifyPayment(input: { orderId: string; paymentId: string; signature: string }): boolean {
    return paymentSignatureValid(DEV_PAYMENTS_SECRET, input);
  }

  parseWebhook(rawBody: Buffer, headers: Record<string, string | string[] | undefined>): PaymentEvent | null {
    return parsePaymentWebhook(DEV_PAYMENTS_SECRET, rawBody, headers);
  }

  orderStatus(orderId: string): Promise<{ status: 'open' | 'pending' | 'failed' } | { status: 'paid'; paymentId: string }> {
    return Promise.resolve(this.held.get(orderId) ?? { status: 'open' });
  }

  /** Tests: what the gateway holds for an order. */
  settle(orderId: string, state: { status: 'open' | 'pending' | 'failed' } | { status: 'paid'; paymentId: string }): void {
    this.held.set(orderId, state);
  }
}
