import { randomUUID } from 'node:crypto';
import type { GatewayPayment, OrderCreated, OrderState, PaymentEvent, PaymentsPort } from '../../modules/billing';
import { parsePaymentWebhook, paymentSignatureValid, signPayment } from '../razorpay/signatures';

/** The dev gateway's secret, public on purpose: the gateway exists only with APP_ENV=local (env.ts refuses it elsewhere). */
export const DEV_PAYMENTS_SECRET = 'dev-checkout-secret';

const id = (prefix: string) => `${prefix}${randomUUID().replace(/-/g, '').slice(0, 14)}`;

/**
 * A local gateway for development and the integration tests (DEV_CHECKOUT=true, APP_ENV=local only). It speaks
 * Razorpay's protocol with a dev secret: orders are made here, the checkout settles at once with a payment id and its
 * real HMAC signature (handed to the app in `dev`, as a gateway's checkout would), and webhooks are signed the same
 * way. Like Razorpay with manual capture, the payment is only **authorised** until the server captures it (review
 * M3). `settle`, `setPayment` and `refuseCapture` let a test say what the gateway holds.
 */
export class DevPaymentsAdapter implements PaymentsPort {
  private readonly held = new Map<string, OrderState>();
  private readonly payments = new Map<string, GatewayPayment>();
  private readonly orderPayment = new Map<string, string>();
  private readonly refused = new Set<string>();

  createOrder(input: { amountPaise: number }): Promise<OrderCreated> {
    return Promise.resolve(this.reopen({ orderId: id('order_dev_'), amountPaise: input.amountPaise, currency: 'INR' }));
  }

  reopen(order: { orderId: string; amountPaise: number; currency: string }): OrderCreated {
    let paymentId = this.orderPayment.get(order.orderId);
    if (!paymentId) {
      paymentId = id('pay_dev_');
      this.orderPayment.set(order.orderId, paymentId);
      this.payments.set(paymentId, { status: 'authorized', orderId: order.orderId, amountPaise: order.amountPaise, currency: order.currency });
    }
    const { orderId, amountPaise } = order;
    return { provider: 'dev', orderId, keyId: 'dev', scriptUrl: null, dev: { paymentId, signature: signPayment(DEV_PAYMENTS_SECRET, orderId, paymentId) }, amountPaise, currency: 'INR' };
  }

  verifyPayment(input: { orderId: string; paymentId: string; signature: string }): boolean {
    return paymentSignatureValid(DEV_PAYMENTS_SECRET, input);
  }

  parseWebhook(rawBody: Buffer, headers: Record<string, string | string[] | undefined>): PaymentEvent | null {
    return parsePaymentWebhook(DEV_PAYMENTS_SECRET, rawBody, headers);
  }

  orderStatus(orderId: string): Promise<OrderState> {
    return Promise.resolve(this.held.get(orderId) ?? { status: 'open' });
  }

  payment(paymentId: string): Promise<GatewayPayment | null> {
    return Promise.resolve(this.payments.get(paymentId) ?? null);
  }

  capture(input: { paymentId: string; amountPaise: number; currency: string }): Promise<boolean> {
    const p = this.payments.get(input.paymentId);
    if (!p || this.refused.has(input.paymentId)) return Promise.resolve(false);
    if (p.status === 'authorized' && p.amountPaise === input.amountPaise && p.currency === input.currency) p.status = 'captured';
    return Promise.resolve(p.status === 'captured');
  }

  /** Tests: what the gateway holds for an order. */
  settle(orderId: string, state: OrderState): void {
    this.held.set(orderId, state);
  }

  /** Tests: what the gateway holds for a payment. */
  setPayment(paymentId: string, payment: GatewayPayment): void {
    this.payments.set(paymentId, payment);
  }

  /** Tests: the gateway refuses to capture this payment (true) or captures it again (false). */
  refuseCapture(paymentId: string, refuse = true): void {
    if (refuse) this.refused.add(paymentId);
    else this.refused.delete(paymentId);
  }
}
