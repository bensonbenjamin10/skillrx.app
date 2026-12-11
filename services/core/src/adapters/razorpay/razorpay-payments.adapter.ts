import type { OrderCreated, PaymentEvent, PaymentsPort } from '../../modules/billing';
import { log } from '../../platform/log';
import { parsePaymentWebhook, paymentSignatureValid } from './signatures';

/**
 * Razorpay web checkout over its REST API (fetch, no SDK; ADR-0005): one-time orders, opened in the browser by
 * Razorpay's checkout script with our public key id, and checked here with our secrets. The secrets never leave the
 * server. Docs: Orders API (POST /v1/orders), Fetch payments of an order (GET /v1/orders/:id/payments).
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
    return { provider: 'razorpay', orderId: id, keyId: this.cfg.keyId, scriptUrl: SCRIPT, dev: null, amountPaise: input.amountPaise, currency: 'INR' };
  }

  verifyPayment(input: { orderId: string; paymentId: string; signature: string }): boolean {
    return paymentSignatureValid(this.cfg.keySecret, input);
  }

  parseWebhook(rawBody: Buffer, headers: Record<string, string | string[] | undefined>): PaymentEvent | null {
    return this.cfg.webhookSecret ? parsePaymentWebhook(this.cfg.webhookSecret, rawBody, headers) : null;
  }

  async orderStatus(orderId: string): Promise<{ status: 'open' | 'pending' | 'failed' } | { status: 'paid'; paymentId: string }> {
    const res = await this.call('GET', `/orders/${encodeURIComponent(orderId)}/payments`);
    const items = Array.isArray(res.items) ? (res.items as Array<{ id?: unknown; status?: unknown }>) : [];
    const paid = items.find((p) => p.status === 'captured' || p.status === 'authorized');
    if (paid && typeof paid.id === 'string') return { status: 'paid', paymentId: paid.id };
    if (items.some((p) => p.status === 'created')) return { status: 'pending' };
    if (items.length && items.every((p) => p.status === 'failed')) return { status: 'failed' };
    return { status: 'open' };
  }

  private async call(method: 'GET' | 'POST', path: string, body?: unknown): Promise<Record<string, unknown>> {
    const started = Date.now();
    const res = await this.fetchImpl(API + path, {
      method,
      headers: { authorization: this.auth, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      log.warn('RAZORPAY_ERROR', `razorpay ${method} ${path.split('/')[1]} failed`, { status: res.status, ms: Date.now() - started });
      throw new Error(`razorpay ${res.status}`);
    }
    return json;
  }
}
