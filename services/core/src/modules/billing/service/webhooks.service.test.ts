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
  const recorded: RecordedEvent[] = [];
  const store = {
    record: async (e: RecordedEvent, outcome: string) => (calls.push(`record:${outcome}`), recorded.push(e), 'recorded' as const),
    applyStore: async (e: StoreEvent, plan: string | null, _now: Date, r: RecordedEvent, gone?: boolean) => (calls.push(`apply:${e.doctorId}:${plan}${gone ? ':gone' : ''}`), recorded.push(r), 'granted'),
    transferStore: async (from: string[], to: string) => (calls.push(`transfer:${from.join(',')}>${to}`), 'transferred' as const),
  } as unknown as Entitlements;
  return { store, calls, recorded };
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
  store: 'app_store',
  summary: { event: 'INITIAL_PURCHASE', originalTransactionId: 'otx' },
  ...over,
});

/** `gone`: doctor ids whose account no longer exists. */
function service(appEnv: 'local' | 'staging' | 'production', e: StoreEvent, gone: string[] = []) {
  const { store, calls, recorded } = fakeStore();
  const port: StoreEntitlementsPort = { parseWebhook: () => e };
  const directory = { exists: async (id: string) => !gone.includes(id) };
  const s = new WebhooksService(store, billingConfig(undefined), null as never, null, port, { APP_ENV: appEnv }, directory);
  return { run: () => s.storeEvent({ event: { app_user_id: DOCTOR, subscriber_attributes: { $email: { value: 'a@b.c' } } } }, {}), calls, recorded };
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

describe('an account that is gone (account deletion, review M1, S7)', () => {
  it('a store event for a doctor who is gone is passed on as such: no new plan opens for them', async () => {
    const s = service('production', event({}), [DOCTOR]);
    await s.run();
    expect(s.calls).toEqual([`apply:${DOCTOR}:monthly:gone`]);
  });
  it('a transfer to an account that is gone moves nothing; from one that is gone to a living doctor it is applied', async () => {
    const transfer = event({ kind: 'transfer', type: 'TRANSFER', doctorId: null, transferredFrom: [DOCTOR], transferredTo: [OTHER] });
    const toGone = service('production', transfer, [OTHER]);
    await toGone.run();
    expect(toGone.calls).toEqual(['record:erased']);
    const fromGone = service('production', transfer, [DOCTOR]);
    await fromGone.run();
    expect(fromGone.calls).toEqual([`transfer:${DOCTOR}>${OTHER}`]);
  });
  it('what is recorded of an event is the adapter\'s summary, never the store\'s body (review M2)', async () => {
    const s = service('production', event({}));
    await s.run();
    expect(s.recorded.map((r) => r.payload)).toEqual([{ event: 'INITIAL_PURCHASE', originalTransactionId: 'otx' }]);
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
