import { Inject, Injectable } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { ENTITLEMENTS, type Entitlements, type RecordedEvent } from '../repository/entitlements';
import { CheckoutService } from './checkout.service';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { PAYMENTS, STORE_ENTITLEMENTS, type PaymentsPort, type StoreEntitlementsPort } from './payments';

type Headers = Record<string, string | string[] | undefined>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** A store app user id that is one of our doctor ids (lowercase uuid), or null (an anonymous RevenueCat id). */
const ours = (id: string | null | undefined): string | null => (id && UUID.test(id) ? id.toLowerCase() : null);

/**
 * The gateway's and the store's webhooks. Each is authenticated by its adapter (a signature over the raw body, or the
 * shared secret), recorded once per event id, and applied once: a redelivery answers 200 and changes nothing.
 */
@Injectable()
export class WebhooksService {
  constructor(
    @Inject(ENTITLEMENTS) private readonly store: Entitlements,
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
    @Inject(CheckoutService) private readonly checkout: CheckoutService,
    @Inject(PAYMENTS) private readonly payments: PaymentsPort | null,
    @Inject(STORE_ENTITLEMENTS) private readonly storeEvents: StoreEntitlementsPort | null,
    @Inject(ENV) private readonly env: Pick<Env, 'APP_ENV'>,
  ) {}

  async payment(rawBody: Buffer | undefined, headers: Headers, payload: unknown, now = new Date()): Promise<string> {
    const e = this.payments && rawBody ? this.payments.parseWebhook(rawBody, headers) : null;
    if (!e) {
      log.warn('PAYMENT_WEBHOOK_REFUSED', 'payment webhook signature did not match or gateway not configured');
      throw new AppError('UNAUTHENTICATED', 'Signature did not match.');
    }
    const c = e.orderId ? await this.store.checkout(e.orderId) : null;
    const record: RecordedEvent = { provider: 'razorpay', eventId: e.eventId, type: e.type, doctorId: c?.doctorId ?? null, ref: e.orderId ?? e.paymentId, payload };
    let outcome: string;
    if (e.kind === 'paid' && e.orderId && e.paymentId)
      outcome = c
        ? await this.store.grantWeb({ orderId: e.orderId, paymentId: e.paymentId, period: this.checkout.periodOf(c.plan), now, event: record })
        : await this.store.record(record, 'unknown_order');
    else if (e.kind === 'failed' && e.orderId) outcome = await this.store.markCheckout({ orderId: e.orderId, status: 'failed', event: record });
    else if (e.kind === 'refund' || e.kind === 'dispute_lost')
      // A lost dispute takes the whole payment back; a refund ends the plan only in full (review M1, M2).
      outcome = await this.store.reverseWeb({ orderId: e.orderId, paymentId: e.paymentId, full: e.kind === 'dispute_lost' || e.fullRefund, now, event: record });
    else outcome = await this.store.record(record, 'ignored');
    log.info('PAYMENT_WEBHOOK', `payment event ${e.type}`, { kind: e.kind, outcome });
    return outcome;
  }

  async storeEvent(body: unknown, headers: Headers, now = new Date()): Promise<string> {
    const e = this.storeEvents ? this.storeEvents.parseWebhook(body, headers) : null;
    if (!e) {
      log.warn('STORE_WEBHOOK_REFUSED', 'store webhook secret did not match or store not configured');
      throw new AppError('UNAUTHENTICATED', 'Not authorised.');
    }
    const doctorId = ours(e.doctorId);
    const to = e.kind === 'transfer' ? (e.transferredTo.map(ours).find(Boolean) ?? null) : null;
    const record: RecordedEvent = { provider: 'revenuecat', eventId: e.eventId, type: e.type, doctorId: doctorId ?? to, ref: e.ref, payload: body };
    let outcome: string;
    // A sandbox (test) purchase never opens a real plan in production; staging and local take them (review M4).
    if (e.sandbox && this.env.APP_ENV === 'production') outcome = await this.store.record(record, 'sandbox');
    else if (e.kind === 'transfer') {
      // Ids that are not our doctors (anonymous app users) are ignored; nothing moves without a doctor on each side.
      const from = e.transferredFrom.map(ours).filter((d): d is string => !!d);
      outcome = to && from.length ? await this.store.transferStore(from, to, e.at, now, record) : await this.store.record(record, 'no_doctor');
    } else if (!doctorId) outcome = await this.store.record(record, 'no_doctor');
    else {
      const plan = planForProduct(this.config.plans, e.productId);
      if (e.productId && !plan) log.warn('STORE_PRODUCT_UNKNOWN', 'store product is not in the plans configuration', { productId: e.productId });
      outcome = await this.store.applyStore({ ...e, doctorId, ref: e.ref ?? `${doctorId}:${e.productId ?? 'unknown'}` }, plan, now, record);
    }
    log.info('STORE_WEBHOOK', `store event ${e.type}`, { kind: e.kind, outcome });
    return outcome;
  }
}

/**
 * The plan a store product opens. Google Play subscriptions arrive as `<product>:<base plan>` (RevenueCat), App Store
 * products as the bare id; either matches the configured product id.
 */
export function planForProduct(plans: ReadonlyArray<{ id: string; storeProductIds: string[] }>, productId: string | null): string | null {
  if (!productId) return null;
  const bare = productId.split(':')[0]!;
  return plans.find((p) => p.storeProductIds.includes(productId) || p.storeProductIds.includes(bare))?.id ?? null;
}
