import { createHash, timingSafeEqual } from 'node:crypto';
import type { StoreEntitlementsPort, StoreEvent, StoreEventKind } from '../../modules/billing';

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

type Obj = Record<string, unknown>;
const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);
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
  };
}
