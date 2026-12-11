import type { GatewayPayment, OrderCreated, OrderState, PaymentEvent, PaymentsPort } from '../../modules/billing';
import { log } from '../../platform/log';
import { parsePaymentWebhook, paymentSignatureValid } from './signatures';

/**
 * Razorpay web checkout over its REST API (fetch, no SDK; ADR-0005): one-time orders, opened in the browser by
 * Razorpay's checkout script with our public key id, and checked here with our secrets. The secrets never leave the
 * server. Docs: Orders API (POST /v1/orders), Fetch payments of an order (GET /v1/orders/:id/payments), Fetch a payment
 * (GET /v1/payments/:id) and Capture a payment (POST /v1/payments/:id/capture {amount, currency}).
 */
const API = 'https://api.razorpay.com/v1';
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
const TIMEOUT_MS = 10_000;

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  /** Without it, every webhook is refused (the checkout's own signed result and the status check still grant). */
  webhookSecret: string | null;
}

export class RazorpayPaymentsAdapter implements PaymentsPort {
  private readonly auth: string;
  constructor(
    private readonly cfg: RazorpayConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.auth = `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64')}`;
  }

  async createOrder(input: { amountPaise: number; receipt: string; doctorId: string; planId: string }): Promise<OrderCreated> {
    const res = await this.call('POST', '/orders', {
      amount: input.amountPaise,
      currency: 'INR',
      receipt: input.receipt.slice(0, 40),
      notes: { doctor_id: input.doctorId, plan_id: input.planId },
    });
    const id = typeof res.id === 'string' ? res.id : null;
    if (!id) throw new Error('razorpay order has no id');
    return this.reopen({ orderId: id, amountPaise: input.amountPaise, currency: 'INR' });
  }

  reopen(order: { orderId: string; amountPaise: number; currency: string }): OrderCreated {
    return { provider: 'razorpay', orderId: order.orderId, keyId: this.cfg.keyId, scriptUrl: SCRIPT, dev: null, amountPaise: order.amountPaise, currency: 'INR' };
  }

  verifyPayment(input: { orderId: string; paymentId: string; signature: string }): boolean {
    return paymentSignatureValid(this.cfg.keySecret, input);
  }

  parseWebhook(rawBody: Buffer, headers: Record<string, string | string[] | undefined>): PaymentEvent | null {
    return this.cfg.webhookSecret ? parsePaymentWebhook(this.cfg.webhookSecret, rawBody, headers) : null;
  }

  async orderStatus(orderId: string): Promise<OrderState> {
    const res = await this.call('GET', `/orders/${encodeURIComponent(orderId)}/payments`);
    const items = Array.isArray(res.items) ? (res.items as Array<{ id?: unknown; status?: unknown }>) : [];
    // Captured is paid; authorised is money held but not ours until captured (review M3).
    for (const status of ['captured', 'authorized'] as const) {
      const p = items.find((i) => i.status === status && typeof i.id === 'string');
      if (p) return { status, paymentId: p.id as string };
    }
    if (items.some((p) => p.status === 'created')) return { status: 'pending' };
    if (items.length && items.every((p) => p.status === 'failed')) return { status: 'failed' };
    return { status: 'open' };
  }

  async payment(paymentId: string): Promise<GatewayPayment | null> {
    const res = await this.call('GET', `/payments/${encodeURIComponent(paymentId)}`, undefined, [404, 400]);
    if (!res) return null;
    return toPayment(res);
  }

  async capture(input: { paymentId: string; amountPaise: number; currency: string }): Promise<boolean> {
    try {
      const res = await this.call('POST', `/payments/${encodeURIComponent(input.paymentId)}/capture`, { amount: input.amountPaise, currency: input.currency }, [400]);
      if (res) return res.status === 'captured';
      // Refused: already captured (by us or by automatic capture) is still captured.
      return (await this.payment(input.paymentId))?.status === 'captured';
    } catch {
      return false;
    }
  }

  private async call(method: 'GET' | 'POST', path: string, body: unknown, absent: number[]): Promise<Record<string, unknown> | null>;
  private async call(method: 'GET' | 'POST', path: string, body?: unknown): Promise<Record<string, unknown>>;
  private async call(method: 'GET' | 'POST', path: string, body?: unknown, absent: number[] = []): Promise<Record<string, unknown> | null> {
    const started = Date.now();
    const res = await this.fetchImpl(API + path, {
      method,
      headers: { authorization: this.auth, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok && absent.includes(res.status)) return null;
    if (!res.ok) {
      log.warn('RAZORPAY_ERROR', `razorpay ${method} ${path.split('/')[1]} failed`, { status: res.status, ms: Date.now() - started });
      throw new Error(`razorpay ${res.status}`);
    }
    return json;
  }
}

const PAYMENT_STATUSES = ['created', 'authorized', 'captured', 'refunded', 'failed'] as const;

function toPayment(r: Record<string, unknown>): GatewayPayment | null {
  const status = PAYMENT_STATUSES.find((x) => x === r.status);
  if (!status || typeof r.amount !== 'number' || typeof r.currency !== 'string') return null;
  return { status, orderId: typeof r.order_id === 'string' ? r.order_id : null, amountPaise: r.amount, currency: r.currency };
}
