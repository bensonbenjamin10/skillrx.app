import { describe, expect, it } from 'vitest';
import { RevenueCatWebhookAdapter } from './revenuecat-webhook.adapter';

const DOCTOR = '6f1c2b3a-1111-4222-8333-444455556666';
const event = (type: string, extra: Record<string, unknown> = {}) => ({
  api_version: '1.0',
  event: {
    id: `evt-${type}`,
    type,
    app_user_id: DOCTOR,
    product_id: 'skillrx_yearly',
    original_transaction_id: 'otx_1',
    purchased_at_ms: 1_765_000_000_000,
    expiration_at_ms: 1_796_536_000_000,
    event_timestamp_ms: 1_765_000_001_000,
    ...extra,
  },
});
const a = new RevenueCatWebhookAdapter('rc-secret');

describe('RevenueCat webhook', () => {
  it('needs the shared secret in Authorization (exact or as a Bearer token)', () => {
    expect(a.parseWebhook(event('RENEWAL'), {})).toBeNull();
    expect(a.parseWebhook(event('RENEWAL'), { authorization: 'wrong' })).toBeNull();
    expect(a.parseWebhook(event('RENEWAL'), { authorization: 'rc-secret' })).not.toBeNull();
    expect(a.parseWebhook(event('RENEWAL'), { authorization: 'Bearer rc-secret' })).not.toBeNull();
  });
  it('maps each event type to ours, with the doctor, product, subscription and period end', () => {
    const h = { authorization: 'rc-secret' };
    const kinds = ['INITIAL_PURCHASE', 'RENEWAL', 'CANCELLATION', 'EXPIRATION', 'BILLING_ISSUE', 'PRODUCT_CHANGE', 'UNCANCELLATION', 'TEST', 'TRANSFER'].map(
      (t) => a.parseWebhook(event(t), h)?.kind,
    );
    expect(kinds).toEqual(['purchase', 'renewal', 'cancel', 'expire', 'billing_issue', 'product_change', 'uncancel', 'ignored', 'transfer']);
    expect(a.parseWebhook(event('RENEWAL'), h)).toEqual({
      eventId: 'evt-RENEWAL',
      type: 'RENEWAL',
      kind: 'renewal',
      doctorId: DOCTOR,
      productId: 'skillrx_yearly',
      ref: 'otx_1',
      periodEnd: new Date(1_796_536_000_000),
      at: new Date(1_765_000_001_000),
      sandbox: false,
      transferredFrom: [],
      transferredTo: [],
    });
  });
  it('marks a sandbox purchase; a transfer names the app users it moved from and to', () => {
    const h = { authorization: 'rc-secret' };
    expect(a.parseWebhook(event('INITIAL_PURCHASE', { environment: 'SANDBOX' }), h)?.sandbox).toBe(true);
    expect(a.parseWebhook(event('INITIAL_PURCHASE', { environment: 'PRODUCTION' }), h)?.sandbox).toBe(false);
    const t = a.parseWebhook({ api_version: '1.0', event: { id: 'evt-t', type: 'TRANSFER', transferred_from: ['$RCAnonymousID:x', DOCTOR], transferred_to: ['abc', 7] } }, h);
    expect(t).toMatchObject({ kind: 'transfer', doctorId: null, transferredFrom: ['$RCAnonymousID:x', DOCTOR], transferredTo: ['abc'] });
  });
  it('a cancellation by customer support is a refund; a product change names the new product', () => {
    const h = { authorization: 'rc-secret' };
    expect(a.parseWebhook(event('CANCELLATION', { cancel_reason: 'CUSTOMER_SUPPORT' }), h)?.kind).toBe('refund');
    expect(a.parseWebhook(event('CANCELLATION', { cancel_reason: 'UNSUBSCRIBE' }), h)?.kind).toBe('cancel');
    expect(a.parseWebhook(event('PRODUCT_CHANGE', { new_product_id: 'skillrx_monthly' }), h)?.productId).toBe('skillrx_monthly');
  });
  it('a body that is not an event is refused', () => {
    expect(a.parseWebhook({ nope: true }, { authorization: 'rc-secret' })).toBeNull();
    expect(a.parseWebhook({ event: { type: 'RENEWAL' } }, { authorization: 'rc-secret' })).toBeNull();
  });
});
