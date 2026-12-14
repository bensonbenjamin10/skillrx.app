import { describe, expect, it, vi } from 'vitest';
import type { Entitlements, StoredCheckout } from '../repository/entitlements';
import { CheckoutService } from './checkout.service';
import { billingConfig } from './config';
import type { PaymentsPort } from './payments';

const DOCTOR = '6f1c2b3a-1111-4222-8333-444455556666';

/**
 * An order of the doctor's, already settled by `pay_first`, and a gateway holding a second payment of it (authorised
 * unless `held` says otherwise). `alive: false`: the doctor's account no longer exists. `closing`: the doctor has
 * asked to delete it and the day has not come.
 */
function setup(status: StoredCheckout['status'], alive: boolean | boolean[] = true, held: 'authorized' | 'captured' = 'authorized', granted: 'already' | 'already_other' | 'granted' = 'already', closing = false) {
  const calls: string[] = [];
  const answers = Array.isArray(alive) ? [...alive] : null;
  const order: StoredCheckout = { orderId: 'order_1', doctorId: DOCTOR, plan: 'monthly', amountPaise: 49_900, currency: 'INR', provider: 'dev', status, paymentId: 'pay_first', createdAt: new Date() };
  const store = {
    checkout: async () => order,
    grantWeb: async (i: { doctorGone?: boolean }) => (calls.push(i.doctorGone ? 'grant:gone' : 'grant'), i.doctorGone ? ('erased' as const) : granted),
    markCheckout: async () => (calls.push('mark'), 'updated' as const),
    hasPending: async () => false,
    active: async () => null,
    paidAhead: async () => [],
  } as unknown as Entitlements;
  const gateway = {
    verifyPayment: () => true,
    payment: async () => ({ status: held, orderId: 'order_1', amountPaise: 49_900, currency: 'INR' }),
    capture: async () => (calls.push('capture'), true),
    createOrder: async () => (calls.push('order'), { provider: 'dev', orderId: 'order_2', keyId: 'dev', scriptUrl: null, dev: null, amountPaise: 49_900, currency: 'INR' }),
  } as unknown as PaymentsPort;
  return { s: new CheckoutService(store, billingConfig(undefined), gateway, { exists: async () => (answers ? (answers.shift() ?? false) : (alive as boolean)), closing: async () => closing }), calls };
}

describe('one payment per order (review round 2, L1)', () => {
  it.each(['paid', 'refunded'] as const)('a second payment of an order already %s is never captured', async (status) => {
    const { s, calls } = setup(status);
    await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' });
    expect(calls).toEqual([]);
  });
  it('the payment that paid the order settles as before (already granted)', async () => {
    const { s, calls } = setup('paid');
    await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_first', signature: 'sig' });
    expect(calls).toEqual(['capture', 'grant']);
  });
  it('an open order captures its first payment', async () => {
    const { s, calls } = setup('open');
    await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' });
    expect(calls).toEqual(['capture', 'grant']);
  });
});

describe('an account that is set to be deleted (PR 73 review, L1)', () => {
  it('no new order is made', async () => {
    const { s, calls } = setup('open', true, 'authorized', 'already', true);
    await expect(s.start(DOCTOR, 'monthly')).rejects.toMatchObject({ code: 'ACCOUNT_CLOSING' });
    expect(calls).toEqual([]);
  });
  it('a payment authorised on an order opened before the ask is not captured', async () => {
    const { s, calls } = setup('open', true, 'authorized', 'already', true);
    expect((await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' })).entitlement.active).toBe(false);
    expect(calls).toEqual([]);
  });
  it('one the gateway captured itself opens its plan: the money came, and the account can still be kept', async () => {
    const { s, calls } = setup('open', true, 'captured', 'granted', true);
    await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' });
    expect(calls).toEqual(['grant']);
  });
});

describe('an account that is gone (account deletion, review M1)', () => {
  it('no order is made for a doctor whose account is gone: the token is answered as ended', async () => {
    const { s, calls } = setup('open', false);
    await expect(s.start(DOCTOR, 'monthly')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(calls).toEqual([]);
  });
  it('an authorised payment is not captured, so nothing is taken', async () => {
    const { s, calls } = setup('open', false);
    expect((await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' })).entitlement.active).toBe(false);
    expect(calls).toEqual([]);
  });
  it('a payment the gateway already captured marks the order paid and opens no plan', async () => {
    const { s, calls } = setup('open', false, 'captured');
    await s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' });
    expect(calls).toEqual(['grant:gone']);
  });
  it('says so for a refund: a captured payment for nobody, and an account that ended while its plan was written', async () => {
    const logged = async (alive: boolean | boolean[], granted: 'already' | 'already_other' | 'granted') => {
      const err = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
      try {
        await setup('open', alive, 'captured', granted).s.verify(DOCTOR, { orderId: 'order_1', paymentId: 'pay_second', signature: 'sig' });
        return err.mock.calls.map((c) => JSON.parse(String(c[0])) as { code: string; orderId: string; plan: boolean });
      } finally {
        err.mockRestore();
      }
    };
    expect(await logged(false, 'already')).toMatchObject([{ code: 'PAYMENT_FOR_ERASED_DOCTOR', orderId: 'order_1', plan: false }]);
    // Alive at the check before the plan was written, gone at the check after it.
    expect(await logged([true, false], 'granted')).toMatchObject([{ code: 'PAYMENT_FOR_ERASED_DOCTOR', orderId: 'order_1', plan: true }]);
    expect(await logged(true, 'granted')).toEqual([]);
    // A second payment of a paid order that the gateway captured is a second charge, for anybody (PR 71 review L1).
    expect(await logged(true, 'already_other')).toMatchObject([{ code: 'PAYMENT_SECOND_CAPTURE', orderId: 'order_1' }]);
    expect(await logged(true, 'already')).toEqual([]);
  });
});

describe("Me's \"Your plan\" row (R1-180)", () => {
  it('is the delete screen\'s answer: a web plan waiting behind a cancelled store plan is named, paid to its own end', async () => {
    const now = new Date('2027-01-01T00:00:00Z');
    const day = (d: number) => new Date(now.getTime() + d * 86_400_000);
    const plans = [
      { plan: 'monthly', source: 'store', store: 'app_store', status: 'cancelled', willRenew: false, periodStart: day(-10), periodEnd: day(20) },
      { plan: 'yearly', source: 'web', store: null, status: 'active', willRenew: false, periodStart: day(20), periodEnd: day(385) },
    ];
    const store = { hasPending: async () => false, active: async () => ({ plan: 'monthly', periodEnd: day(20), source: 'store', willRenew: false }), paidAhead: async () => plans } as unknown as Entitlements;
    const s = new CheckoutService(store, billingConfig(undefined), null, { exists: async () => true, closing: async () => false });
    const r = await s.entitlement(DOCTOR, now);
    expect(r.entitlement).toMatchObject({ active: true, source: 'store', willRenew: false });
    expect(r.yourPlan).toEqual({ name: 'Yearly', source: 'web', store: null, willRenew: false, paidUntil: day(385).toISOString() });
  });
});
