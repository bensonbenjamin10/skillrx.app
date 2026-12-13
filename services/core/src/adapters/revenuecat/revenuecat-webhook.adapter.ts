import { createHash, timingSafeEqual } from 'node:crypto';
import type { EventSummary, StoreEntitlementsPort, StoreEvent, StoreEventKind, StoreName } from '../../modules/billing';

/**
 * RevenueCat's webhook (docs: "Webhooks" and "Event types and fields"). RevenueCat sends the Authorization header value
 * set in its dashboard on every request; we compare it in constant time to REVENUECAT_WEBHOOK_SECRET (the exact value,
 * or "Bearer <value>"). The app's RevenueCat user id is our doctor id, so `app_user_id` names the doctor.
 */
const KINDS: Record<string, StoreEventKind> = {
  INITIAL_PURCHASE: 'purchase',
  RENEWAL: 'renewal',
  PRODUCT_CHANGE: 'product_change',
  UNCANCELLATION: 'uncancel',
  CANCELLATION: 'cancel',
  EXPIRATION: 'expire',
  BILLING_ISSUE: 'billing_issue',
  TRANSFER: 'transfer',
};

/** RevenueCat's `store` values for the two stores the app is sold in; anything else (a promotional grant) is neither. */
const STORES: Record<string, StoreName> = { APP_STORE: 'app_store', MAC_APP_STORE: 'app_store', PLAY_STORE: 'play_store' };

type Obj = Record<string, unknown>;
const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const ms = (v: unknown): Date | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? new Date(v) : null);
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x) : []);
const digest = (s: string): Buffer => createHash('sha256').update(s).digest();

export class RevenueCatWebhookAdapter implements StoreEntitlementsPort {
  constructor(private readonly secret: string) {}

  parseWebhook(body: unknown, headers: Record<string, string | string[] | undefined>): StoreEvent | null {
    const raw = headers.authorization;
    const auth = Array.isArray(raw) ? raw[0] : raw;
    if (!auth || !this.authorised(auth)) return null;
    const e = body && typeof body === 'object' ? ((body as Obj).event as Obj | undefined) : undefined;
    if (!e || typeof e !== 'object') return null;
    const eventId = str(e.id);
    const type = str(e.type);
    if (!eventId || !type) return null;
    return mapEvent(eventId, type, e);
  }

  private authorised(given: string): boolean {
    // Hash both sides so the comparison is constant-time whatever their lengths.
    const g = digest(given.trim());
    return timingSafeEqual(g, digest(this.secret)) || timingSafeEqual(g, digest(`Bearer ${this.secret}`));
  }
}

/**
 * One RevenueCat event in our words. A cancellation by the store's customer support is a refund: it ends the plan now.
 * `environment` is SANDBOX for a test purchase (production refuses those); a TRANSFER names the app users the
 * purchases moved from and to (`transferred_from`, `transferred_to`) and carries no product or transaction.
 */
export function mapEvent(eventId: string, type: string, e: Obj): StoreEvent {
  let kind: StoreEventKind = KINDS[type] ?? 'ignored';
  if (type === 'CANCELLATION' && e.cancel_reason === 'CUSTOMER_SUPPORT') kind = 'refund';
  const productId = type === 'PRODUCT_CHANGE' ? (str(e.new_product_id) ?? str(e.product_id)) : str(e.product_id);
  return {
    eventId,
    type,
    kind,
    doctorId: str(e.app_user_id),
    productId,
    ref: str(e.original_transaction_id),
    periodEnd: ms(e.expiration_at_ms),
    at: ms(e.event_timestamp_ms) ?? ms(e.purchased_at_ms) ?? new Date(),
    sandbox: e.environment === 'SANDBOX',
    transferredFrom: type === 'TRANSFER' ? strs(e.transferred_from) : [],
    transferredTo: type === 'TRANSFER' ? strs(e.transferred_to) : [],
    store: STORES[str(e.store) ?? ''] ?? null,
    summary: summaryOf(type, productId, e),
  };
}

/**
 * What is kept of an event: the transaction ids the store settles a dispute on, the product, price, times and reasons.
 * Named field by field so nothing else of the event can follow: `app_user_id`, `original_app_user_id`, `aliases`,
 * `subscriber_attributes`, `country_code` and a transfer's app user ids are not recorded (only how many moved).
 */
function summaryOf(type: string, productId: string | null, e: Obj): EventSummary {
  return {
    event: type,
    environment: str(e.environment),
    store: str(e.store),
    productId,
    originalTransactionId: str(e.original_transaction_id),
    transactionId: str(e.transaction_id),
    periodType: str(e.period_type),
    familyShare: typeof e.is_family_share === 'boolean' ? e.is_family_share : null,
    eventAtMs: num(e.event_timestamp_ms),
    purchasedAtMs: num(e.purchased_at_ms),
    expirationAtMs: num(e.expiration_at_ms),
    price: num(e.price),
    priceInPurchasedCurrency: num(e.price_in_purchased_currency),
    currency: str(e.currency),
    cancelReason: str(e.cancel_reason),
    expirationReason: str(e.expiration_reason),
    transferredFrom: type === 'TRANSFER' ? strs(e.transferred_from).length : null,
    transferredTo: type === 'TRANSFER' ? strs(e.transferred_to).length : null,
  };
}
