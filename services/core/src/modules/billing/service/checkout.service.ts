import { Inject, Injectable } from '@nestjs/common';
import type { CheckoutResponse, CheckoutStatusResponse, Entitlement, EntitlementResponse, VerifyPaymentBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { ENTITLEMENTS, type Entitlements } from '../repository/entitlements';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { PAYMENTS, type PaymentsPort } from './payments';

/** A payment reported in progress counts as pending for this long (a UPI collect request expires well before). */
const PENDING_MS = 30 * 60_000;

/**
 * Web checkout (spine step 13, ADR-0005): one gateway order per purchase at the plan's configured price; the plan is
 * granted on the first signed proof of payment (the checkout's result here, or the gateway's webhook), once. The app
 * never names an amount, and nothing is granted on its word alone.
 */
@Injectable()
export class CheckoutService {
  constructor(
    @Inject(ENTITLEMENTS) private readonly store: Entitlements,
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
    @Inject(PAYMENTS) private readonly payments: PaymentsPort | null,
  ) {}

  async entitlement(doctorId: string, now = new Date()): Promise<EntitlementResponse> {
    const [entitlement, pending] = await Promise.all([this.current(doctorId, now), this.store.hasPending(doctorId, new Date(now.getTime() - PENDING_MS))]);
    return { entitlement, pending: pending && !entitlement.active };
  }

  async start(doctorId: string, planId: string): Promise<CheckoutResponse> {
    const gateway = this.gateway();
    const plan = this.config.plans.find((p) => p.id === planId);
    if (!plan) throw new AppError('NOT_FOUND', 'No such plan.');
    const amountPaise = plan.priceInr * 100;
    const order = await gateway.createOrder({ amountPaise, receipt: `${plan.id}-${Date.now().toString(36)}`, doctorId, planId: plan.id });
    await this.store.createCheckout({ orderId: order.orderId, doctorId, plan: plan.id, amountPaise, currency: order.currency, provider: order.provider });
    log.info('CHECKOUT_CREATED', 'web checkout created', { plan: plan.id, provider: order.provider });
    return { checkout: { ...order, planId: plan.id, planName: plan.name, name: this.config.checkout.name, description: `${plan.name} · ${this.config.checkout.description}` } };
  }

  /** The checkout's signed result: grants the plan at once (idempotent: a second call finds the order paid). */
  async verify(doctorId: string, body: VerifyPaymentBody, now = new Date()): Promise<EntitlementResponse> {
    const gateway = this.gateway();
    const c = await this.store.checkout(body.orderId);
    if (!c || c.doctorId !== doctorId) throw new AppError('NOT_FOUND', 'No such checkout.');
    if (!gateway.verifyPayment(body)) {
      log.warn('PAYMENT_SIGNATURE_INVALID', 'checkout result signature did not match', { orderId: body.orderId });
      throw new AppError('PAYMENT_INVALID', 'The payment could not be confirmed.');
    }
    const r = await this.store.grantWeb({ orderId: c.orderId, paymentId: body.paymentId, period: this.periodOf(c.plan), now });
    if (r === 'granted') log.info('ENTITLEMENT_GRANTED', 'web plan granted', { plan: c.plan, via: 'checkout' });
    return this.entitlement(doctorId, now);
  }

  /**
   * Where a checkout stands. While it is not paid here, the gateway is asked: a payment it holds as paid is granted
   * (the webhook may be late or not configured), one in progress is pending (UPI waiting for the bank).
   */
  async status(doctorId: string, orderId: string, now = new Date()): Promise<CheckoutStatusResponse> {
    const c = await this.store.checkout(orderId);
    if (!c || c.doctorId !== doctorId) throw new AppError('NOT_FOUND', 'No such checkout.');
    let status: CheckoutStatusResponse['status'] = c.status === 'refunded' ? 'failed' : c.status;
    if (c.status !== 'paid' && c.status !== 'refunded' && this.payments) {
      const seen = await this.payments.orderStatus(orderId).catch(() => null);
      if (seen?.status === 'paid') {
        const r = await this.store.grantWeb({ orderId, paymentId: seen.paymentId, period: this.periodOf(c.plan), now });
        if (r === 'granted') log.info('ENTITLEMENT_GRANTED', 'web plan granted', { plan: c.plan, via: 'status' });
        status = 'paid';
      } else if (seen && seen.status !== 'open') {
        await this.store.markCheckout({ orderId, status: seen.status });
        status = seen.status;
      } else if (seen) status = c.status === 'failed' ? 'failed' : 'open';
    }
    return { status, entitlement: await this.current(doctorId, now) };
  }

  periodOf(planId: string): 'month' | 'year' {
    return this.config.plans.find((p) => p.id === planId)?.period ?? 'month';
  }

  private gateway(): PaymentsPort {
    if (!this.payments) throw new AppError('CHECKOUT_UNAVAILABLE', 'Checkout is not open yet.');
    return this.payments;
  }

  private async current(doctorId: string, now: Date): Promise<Entitlement> {
    const e = await this.store.active(doctorId, now);
    if (!e) return { active: false, plan: null, planName: null, periodEnd: null, source: null, willRenew: false };
    const name = this.config.plans.find((p) => p.id === e.plan)?.name ?? null;
    return { active: true, plan: e.plan, planName: name, periodEnd: e.periodEnd.toISOString(), source: e.source, willRenew: e.willRenew };
  }
}
