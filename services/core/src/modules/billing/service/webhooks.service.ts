import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { ENTITLEMENTS, type Entitlements, type RecordedEvent } from '../repository/entitlements';
import { CheckoutService } from './checkout.service';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { PAYMENTS, STORE_ENTITLEMENTS, type PaymentsPort, type StoreEntitlementsPort } from './payments';

type Headers = Record<string, string | string[] | undefined>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    else if (e.kind === 'refunded') outcome = await this.store.refundWeb({ orderId: e.orderId, paymentId: e.paymentId, now, event: record });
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
    const doctorId = e.doctorId && UUID.test(e.doctorId) ? e.doctorId : null;
    const record: RecordedEvent = { provider: 'revenuecat', eventId: e.eventId, type: e.type, doctorId, ref: e.ref, payload: body };
    let outcome: string;
    if (!doctorId) outcome = await this.store.record(record, 'no_doctor');
    else {
      const plan = this.config.plans.find((p) => e.productId && p.storeProductIds.includes(e.productId))?.id ?? null;
      if (e.productId && !plan) log.warn('STORE_PRODUCT_UNKNOWN', 'store product is not in the plans configuration', { productId: e.productId });
      outcome = await this.store.applyStore({ ...e, doctorId, ref: e.ref ?? `${doctorId}:${e.productId ?? 'unknown'}` }, plan, now, record);
    }
    log.info('STORE_WEBHOOK', `store event ${e.type}`, { kind: e.kind, outcome });
    return outcome;
  }
}
