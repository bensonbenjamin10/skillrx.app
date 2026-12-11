import { describe, expect, it } from 'vitest';
import type { Entitlements, StoredCheckout } from '../repository/entitlements';
import { CheckoutService } from './checkout.service';
import { billingConfig } from './config';
import type { PaymentsPort } from './payments';

const DOCTOR = '6f1c2b3a-1111-4222-8333-444455556666';

/** An order of the doctor's, already settled by `pay_first`, and a gateway holding a second authorised payment of it. */
function setup(status: StoredCheckout['status']) {
  const calls: string[] = [];
  const order: StoredCheckout = { orderId: 'order_1', doctorId: DOCTOR, plan: 'monthly', amountPaise: 49_900, currency: 'INR', provider: 'dev', status, paymentId: 'pay_first', createdAt: new Date() };
  const store = {
    checkout: async () => order,
    grantWeb: async () => (calls.push('grant'), 'already' as const),
    markCheckout: async () => (calls.push('mark'), 'updated' as const),
    hasPending: async () => false,
    active: async () => null,
  } as unknown as Entitlements;
  const gateway = {
    verifyPayment: () => true,
    payment: async () => ({ status: 'authorized' as const, orderId: 'order_1', amountPaise: 49_900, currency: 'INR' }),
    capture: async () => (calls.push('capture'), true),
  } as unknown as PaymentsPort;
  return { s: new CheckoutService(store, billingConfig(undefined), gateway), calls };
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
