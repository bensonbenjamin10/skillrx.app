import { Inject, Injectable } from '@nestjs/common';
import type { CheckoutResponse, CheckoutStatusResponse, Entitlement, EntitlementResponse, VerifyPaymentBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DirectoryService } from '../../identity';
import { accountPlan } from '../domain/account-plan';
import { ENTITLEMENTS, type Applied, type Entitlements, type RecordedEvent, type StoredCheckout, type WebGrant } from '../repository/entitlements';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { PAYMENTS, type GatewayPayment, type PaymentsPort } from './payments';

/** A payment reported in progress counts as pending for this long (a UPI collect request expires well before). */
const PENDING_MS = 30 * 60_000;
/** An open order is reused for this long when the doctor taps the same plan again (review L10). */
const REUSE_MS = 30 * 60_000;
/** At most this many new checkouts per doctor per hour; then 429 RATE_LIMITED (review L10). */
export const CHECKOUTS_PER_HOUR = 10;
const HOUR_MS = 60 * 60_000;

/** What a payment proof came to: granted (now or before), money held but not captured yet, or not paid. */
type Settled = 'granted' | 'already' | 'pending' | 'not_paid';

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
    @Inject(DirectoryService) private readonly directory: Pick<DirectoryService, 'exists' | 'closing'>,
  ) {}

  async entitlement(doctorId: string, now = new Date()): Promise<EntitlementResponse> {
    const [entitlement, pending] = await Promise.all([this.current(doctorId, now), this.store.hasPending(doctorId, new Date(now.getTime() - PENDING_MS))]);
    return { entitlement, pending: pending && !entitlement.active };
  }

  async start(doctorId: string, planId: string, now = new Date()): Promise<CheckoutResponse> {
    // A token outlives a deleted account by a few minutes: no order is made for a doctor who is gone.
    if (!(await this.directory.exists(doctorId))) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    // Nothing is sold to an account that is being deleted: the doctor keeps the account first.
    if (await this.directory.closing(doctorId)) throw new AppError('ACCOUNT_CLOSING', 'This account is set to be deleted. Keep the account to buy a plan.');
    const gateway = this.gateway();
    const plan = this.config.plans.find((p) => p.id === planId);
    if (!plan) throw new AppError('NOT_FOUND', 'No such plan.');
    // A store plan that renews already pays for everything; a web plan on top would charge twice (review L7).
    if (await this.store.renewingStore(doctorId, now)) throw new AppError('STORE_PLAN_ACTIVE', 'Your plan from the App Store or Google Play is already renewing.');
    const amountPaise = plan.priceInr * 100;
    const named = { planId: plan.id, planName: plan.name, name: this.config.checkout.name, description: `${plan.name} · ${this.config.checkout.description}` };
    const open = await this.store.reusableCheckout(doctorId, plan.id, amountPaise, new Date(now.getTime() - REUSE_MS));
    if (open) return { checkout: { ...gateway.reopen(open), ...named } };
    if ((await this.store.checkoutsSince(doctorId, new Date(now.getTime() - HOUR_MS))) >= CHECKOUTS_PER_HOUR) {
      log.warn('CHECKOUT_RATE_LIMITED', 'too many checkouts in an hour');
      throw new AppError('RATE_LIMITED', 'That is a lot of checkouts in an hour. Try again a little later.');
    }
    const order = await gateway.createOrder({ amountPaise, receipt: `${plan.id}-${now.getTime().toString(36)}`, doctorId, planId: plan.id });
    await this.store.createCheckout({ orderId: order.orderId, doctorId, plan: plan.id, amountPaise, currency: order.currency, provider: order.provider });
    log.info('CHECKOUT_CREATED', 'web checkout created', { plan: plan.id, provider: order.provider });
    return { checkout: { ...order, ...named } };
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
    // A valid signature says the doctor authorised a payment, not that the money is ours: ask the gateway (review M3).
    let held: GatewayPayment | null | 'unreachable';
    try {
      held = await gateway.payment(body.paymentId);
    } catch {
      held = 'unreachable';
    }
    if (held === 'unreachable') await this.store.markCheckout({ orderId: c.orderId, status: 'pending' });
    else await this.settle(gateway, c, body.paymentId, held, now, 'checkout');
    return this.entitlement(doctorId, now);
  }

  /**
   * Grants the order's plan only for a captured payment of this order at its price. An authorised one is captured here
   * for the server's amount first; if the capture fails the order is pending and the webhook or the status check
   * finishes it.
   */
  private async settle(gateway: PaymentsPort, c: StoredCheckout, paymentId: string, held: GatewayPayment | null, now: Date, via: string): Promise<Settled> {
    // One payment per order: an order already paid (or refunded) never captures a second payment (review round 2, L1).
    if ((c.status === 'paid' || c.status === 'refunded') && c.paymentId !== paymentId) {
      log.warn('PAYMENT_ALREADY_SETTLED', 'order was paid by another payment; not captured', { via });
      return 'already';
    }
    if (!held || (held.orderId !== null && held.orderId !== c.orderId) || held.amountPaise !== c.amountPaise || held.currency !== c.currency) {
      log.warn('PAYMENT_MISMATCH', 'payment is not this order’s at its price', { via });
      return 'not_paid';
    }
    if (held.status === 'authorized' && !(await this.directory.exists(c.doctorId))) {
      // Not captured by us: the gateway returns an authorised payment that nobody captures, after its own window.
      log.warn('PAYMENT_FOR_ERASED_DOCTOR', 'a payment was authorised for an account that is gone; not captured', { orderId: c.orderId, paymentId, via, captured: false });
      return 'not_paid';
    }
    if (held.status === 'authorized' && (await this.directory.closing(c.doctorId))) {
      // The order was opened before the doctor asked to delete the account. Not captured while the request stands; if
      // they keep the account, the status check captures it then (while the gateway still holds the authorisation).
      log.warn('PAYMENT_FOR_CLOSING_ACCOUNT', 'a payment was authorised for an account set to be deleted; not captured', { orderId: c.orderId, paymentId, via });
      return 'not_paid';
    }
    if (held.status === 'authorized' && !(await gateway.capture({ paymentId, amountPaise: c.amountPaise, currency: c.currency }))) {
      log.warn('PAYMENT_CAPTURE_FAILED', 'authorised payment could not be captured yet', { via });
      await this.store.markCheckout({ orderId: c.orderId, status: 'pending' });
      return 'pending';
    }
    if (held.status !== 'authorized' && held.status !== 'captured') {
      if (held.status === 'created') await this.store.markCheckout({ orderId: c.orderId, status: 'pending' });
      return held.status === 'created' ? 'pending' : 'not_paid';
    }
    // `erased` and a second payment are settled too: the order is paid and stays so (support refunds the money).
    return (await this.grant(c, paymentId, now, via)) === 'granted' ? 'granted' : 'already';
  }

  /**
   * A captured payment of this order: marks it paid and opens its plan, once (the checkout's result, the status check
   * and the gateway's webhook all end here). When the doctor's account is gone the order is paid and no plan opens:
   * `PAYMENT_FOR_ERASED_DOCTOR` names the order so that support refunds it. A captured payment of an order that
   * another payment paid before is a second charge: `PAYMENT_SECOND_CAPTURE` names it for the refund.
   */
  async grant(c: StoredCheckout, paymentId: string, now: Date, via: string, event?: RecordedEvent): Promise<Applied<WebGrant>> {
    const doctorGone = !(await this.directory.exists(c.doctorId));
    const r = await this.store.grantWeb({ orderId: c.orderId, paymentId, period: this.periodOf(c.plan), now, event, doctorGone });
    if (r === 'granted') log.info('ENTITLEMENT_GRANTED', 'web plan granted', { plan: c.plan, via });
    // The check is read outside the plan's transaction: an account that ended while the plan was written is said too.
    const erased = r === 'erased' || (r === 'granted' && !(await this.directory.exists(c.doctorId)));
    if (erased) log.error('PAYMENT_FOR_ERASED_DOCTOR', 'a payment was captured for an account that is gone: refund it', { orderId: c.orderId, paymentId, via, captured: true, plan: r === 'granted' });
    if (r === 'already_other') log.error('PAYMENT_SECOND_CAPTURE', 'a second payment of a paid order was captured: refund it', { orderId: c.orderId, paymentId, via });
    return r;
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
      const gateway = this.payments;
      const seen = await gateway.orderStatus(orderId).catch(() => null);
      if (seen?.status === 'captured' || seen?.status === 'authorized') {
        // Only captured money is paid: an authorised payment is captured first (review M3).
        const held = await gateway.payment(seen.paymentId).catch(() => null);
        const r = held ? await this.settle(gateway, c, seen.paymentId, held, now, 'status') : 'pending';
        status = r === 'granted' || r === 'already' ? 'paid' : r === 'pending' ? 'pending' : c.status === 'failed' ? 'failed' : 'open';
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
    if (!e) return { active: false, plan: null, planName: null, periodEnd: null, source: null, willRenew: false, store: null, paidUntil: null };
    const name = this.config.plans.find((p) => p.id === e.plan)?.name ?? null;
    // The store and the paid-ahead end, read the way the delete screen reads them (one rule for both screens).
    const ahead = accountPlan(await this.store.paidAhead(doctorId, now), now);
    return {
      active: true,
      plan: e.plan,
      planName: name,
      periodEnd: e.periodEnd.toISOString(),
      source: e.source,
      willRenew: e.willRenew,
      // Only when both reads name the same kind of plan; otherwise the open plan's own facts stand.
      store: e.source === 'store' && ahead?.source === 'store' ? ahead.store : null,
      paidUntil: (ahead?.source === e.source ? ahead.paidUntil : e.periodEnd).toISOString(),
    };
  }
}
