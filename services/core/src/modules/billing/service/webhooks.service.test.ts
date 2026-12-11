import { describe, expect, it } from 'vitest';
import type { StoreEvent } from '../domain/subscription';
import type { Entitlements, RecordedEvent } from '../repository/entitlements';
import { billingConfig } from './config';
import type { StoreEntitlementsPort } from './payments';
import { planForProduct, WebhooksService } from './webhooks.service';

const DOCTOR = '6f1c2b3a-1111-4222-8333-444455556666';
const OTHER = '7a2d3c4b-2222-4333-8444-555566667777';

/** A fake store that says which write the service chose. */
function fakeStore() {
  const calls: string[] = [];
  const store = {
    record: async (_e: RecordedEvent, outcome: string) => (calls.push(`record:${outcome}`), 'recorded' as const),
    applyStore: async (e: StoreEvent, plan: string | null) => (calls.push(`apply:${e.doctorId}:${plan}`), 'granted'),
    transferStore: async (from: string[], to: string) => (calls.push(`transfer:${from.join(',')}>${to}`), 'transferred' as const),
  } as unknown as Entitlements;
  return { store, calls };
}

const event = (over: Partial<StoreEvent>): StoreEvent => ({
  eventId: 'e1',
  type: 'INITIAL_PURCHASE',
  kind: 'purchase',
  doctorId: DOCTOR,
  productId: 'skillrx_monthly',
  ref: 'otx',
  periodEnd: new Date(Date.now() + 86_400_000),
  at: new Date(),
  sandbox: false,
  transferredFrom: [],
  transferredTo: [],
  ...over,
});

function service(appEnv: 'local' | 'staging' | 'production', e: StoreEvent) {
  const { store, calls } = fakeStore();
  const port: StoreEntitlementsPort = { parseWebhook: () => e };
  const s = new WebhooksService(store, billingConfig(undefined), null as never, null, port, { APP_ENV: appEnv });
  return { run: () => s.storeEvent({}, {}), calls };
}

describe('store webhook routing', () => {
  it('a sandbox purchase is recorded as sandbox in production and applied in staging and local (review M4)', async () => {
    const prod = service('production', event({ sandbox: true }));
    await prod.run();
    expect(prod.calls).toEqual(['record:sandbox']);
    for (const env of ['staging', 'local'] as const) {
      const s = service(env, event({ sandbox: true }));
      await s.run();
      expect(s.calls).toEqual([`apply:${DOCTOR}:monthly`]);
    }
    const real = service('production', event({}));
    await real.run();
    expect(real.calls).toEqual([`apply:${DOCTOR}:monthly`]);
  });
  it('a transfer moves to the first doctor id it went to, from our doctor ids only (review M5)', async () => {
    const t = service('production', event({ kind: 'transfer', type: 'TRANSFER', doctorId: null, transferredFrom: ['$RCAnonymousID:a', DOCTOR.toUpperCase()], transferredTo: ['$RCAnonymousID:b', OTHER] }));
    await t.run();
    expect(t.calls).toEqual([`transfer:${DOCTOR}>${OTHER}`]);
    const anon = service('production', event({ kind: 'transfer', type: 'TRANSFER', doctorId: null, transferredFrom: [DOCTOR], transferredTo: ['$RCAnonymousID:b'] }));
    await anon.run();
    expect(anon.calls).toEqual(['record:no_doctor']);
  });
  it('an unknown product is passed on with no plan (the domain records unknown_product, review L9)', async () => {
    const u = service('production', event({ productId: 'mystery' }));
    await u.run();
    expect(u.calls).toEqual([`apply:${DOCTOR}:null`]);
  });
});

describe('planForProduct', () => {
  const plans = billingConfig(undefined).plans;
  it('matches App Store ids and Google Play <product>:<base plan> ids', () => {
    expect(planForProduct(plans, 'skillrx_yearly')).toBe('yearly');
    expect(planForProduct(plans, 'skillrx_monthly:monthly-autorenew')).toBe('monthly');
    expect(planForProduct(plans, 'other:skillrx_yearly')).toBeNull();
    expect(planForProduct(plans, null)).toBeNull();
  });
});
