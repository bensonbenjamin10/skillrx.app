import { describe, expect, it } from 'vitest';
import { RazorpayPaymentsAdapter } from './razorpay-payments.adapter';
import { hmacHex, parsePaymentWebhook, paymentSignatureValid, sameSignature, signPayment } from './signatures';

// Known vectors: HMAC-SHA256 hex, computed independently (node -e with crypto.createHmac).
const VECTOR = {
  secret: 'test_secret',
  orderId: 'order_EKwxwAgItmmXdp',
  paymentId: 'pay_29QQoUBi66xm2f',
  signature: '1675549575062101c963f74dfcf27c7368919d5a09736690061d2afa8acea007',
};

describe('checkout signature (order_id|payment_id)', () => {
  it('matches the known vector', () => {
    expect(signPayment(VECTOR.secret, VECTOR.orderId, VECTOR.paymentId)).toBe(VECTOR.signature);
    expect(paymentSignatureValid(VECTOR.secret, VECTOR)).toBe(true);
    expect(paymentSignatureValid(VECTOR.secret, { ...VECTOR, signature: VECTOR.signature.toUpperCase() })).toBe(true);
  });
  it('refuses another order, another payment, another secret, or garbage', () => {
    expect(paymentSignatureValid(VECTOR.secret, { ...VECTOR, orderId: 'order_other' })).toBe(false);
    expect(paymentSignatureValid(VECTOR.secret, { ...VECTOR, paymentId: 'pay_other' })).toBe(false);
    expect(paymentSignatureValid('other', VECTOR)).toBe(false);
    expect(paymentSignatureValid(VECTOR.secret, { ...VECTOR, signature: 'zz' })).toBe(false);
    expect(paymentSignatureValid(VECTOR.secret, { ...VECTOR, signature: '' })).toBe(false);
    expect(sameSignature('ab', 'abc')).toBe(false);
  });
});

const body = (o: unknown) => Buffer.from(JSON.stringify(o));
const signed = (secret: string, raw: Buffer, id = 'evt_1') => ({ 'x-razorpay-signature': hmacHex(secret, raw), 'x-razorpay-event-id': id });

describe('webhook (HMAC over the raw body)', () => {
  it('matches the known vector', () => {
    expect(hmacHex('whsec', '{"event":"payment.captured"}')).toBe('4673dd707ef4c41b987cb7fefe1583142dc702388c93145b7814b9ad3d3c183e');
  });
  it('maps captured, failed, processed refunds and lost disputes; others are ignored', () => {
    const parse = (o: unknown) => {
      const raw = body(o);
      return parsePaymentWebhook('whsec', raw, signed('whsec', raw));
    };
    expect(parse({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1' } } } })).toMatchObject({
      eventId: 'evt_1',
      type: 'payment.captured',
      kind: 'paid',
      orderId: 'order_1',
      paymentId: 'pay_1',
      fullRefund: false,
    });
    expect(parse({ event: 'payment.failed', payload: { payment: { entity: { id: 'pay_2', order_id: 'order_1' } } } })?.kind).toBe('failed');
    // refund.processed carries the refund and the payment (docs sample: amount 500000, amount_refunded 190000, partial).
    const refund = (refunded: number, status: string) => ({
      event: 'refund.processed',
      payload: {
        refund: { entity: { id: 'rfnd_1', amount: refunded, payment_id: 'pay_1', status: 'processed' } },
        payment: { entity: { id: 'pay_1', order_id: 'order_1', amount: 500000, amount_refunded: refunded, refund_status: status, status: 'captured' } },
      },
    });
    expect(parse(refund(190000, 'partial'))).toMatchObject({ kind: 'refund', paymentId: 'pay_1', orderId: 'order_1', fullRefund: false });
    expect(parse(refund(500000, 'full'))).toMatchObject({ kind: 'refund', fullRefund: true });
    expect(parse({ event: 'refund.processed', payload: { refund: { entity: { id: 'rfnd_1', payment_id: 'pay_1' } } } })).toMatchObject({ kind: 'refund', orderId: null, fullRefund: false });
    expect(parse({ event: 'refund.created', payload: refund(500000, 'full').payload })?.kind).toBe('ignored');
    const dispute = (event: string) => ({ event, payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1' } }, dispute: { entity: { payment_id: 'pay_1', status: 'lost' } } } });
    expect(parse(dispute('payment.dispute.lost'))).toMatchObject({ kind: 'dispute_lost', paymentId: 'pay_1', orderId: 'order_1' });
    for (const e of ['payment.dispute.created', 'payment.dispute.won', 'payment.dispute.closed']) expect(parse(dispute(e))?.kind).toBe('ignored');
    expect(parse({ event: 'payment.authorized', payload: {} })?.kind).toBe('ignored');
  });
  it('keeps a summary of the event with nothing about the payer (account deletion, review M2)', () => {
    // The payment entity as the gateway sends it (docs sample fields): the payer's phone, email, UPI id, card and notes.
    const entity = {
      id: 'pay_1',
      order_id: 'order_1',
      amount: 49900,
      currency: 'INR',
      status: 'captured',
      method: 'upi',
      amount_refunded: 0,
      refund_status: null,
      email: 'asha@example.com',
      contact: '+919876543210',
      vpa: 'asha@okbank',
      card: { last4: '1111', name: 'Asha Rao' },
      bank: 'HDFC',
      wallet: null,
      notes: { doctor_id: 'd-1', plan_id: 'monthly' },
      acquirer_data: { rrn: '123' },
    };
    const raw = body({ entity: 'event', account_id: 'acc_1', event: 'payment.captured', created_at: 1765000000, payload: { payment: { entity } } });
    const summary = parsePaymentWebhook('whsec', raw, signed('whsec', raw))!.summary;
    expect(summary).toEqual({
      event: 'payment.captured',
      createdAt: 1765000000,
      orderId: 'order_1',
      paymentId: 'pay_1',
      amount: 49900,
      currency: 'INR',
      status: 'captured',
      method: 'upi',
      errorCode: null,
      amountRefunded: 0,
      refundStatus: null,
      refundId: null,
      refundAmount: null,
      refundState: null,
      disputeId: null,
      disputeAmount: null,
      disputeState: null,
      disputeReason: null,
      disputePhase: null,
      disputeRespondBy: null,
    });
    const kept = JSON.stringify(summary);
    for (const personal of ['asha', '9876543210', 'okbank', '1111', 'HDFC', 'd-1', 'acc_1', '123']) expect(kept).not.toContain(personal);
    // A refund keeps what a dispute is settled on: the refund's id and amounts.
    const refundRaw = body({
      event: 'refund.processed',
      payload: { refund: { entity: { id: 'rfnd_1', amount: 49900, payment_id: 'pay_1', status: 'processed', notes: { reason: 'asked by Asha' } } }, payment: { entity: { ...entity, amount_refunded: 49900, refund_status: 'full' } } },
    });
    const refund = parsePaymentWebhook('whsec', refundRaw, signed('whsec', refundRaw))!.summary;
    expect(refund).toMatchObject({ refundId: 'rfnd_1', refundAmount: 49900, refundState: 'processed', amountRefunded: 49900, refundStatus: 'full' });
    expect(JSON.stringify(refund)).not.toContain('Asha');
    // A dispute keeps why it was raised and the day an answer is due.
    const disputeRaw = body({
      event: 'payment.dispute.lost',
      payload: { payment: { entity }, dispute: { entity: { id: 'disp_1', payment_id: 'pay_1', amount: 49900, status: 'lost', reason_code: 'goods_not_received', phase: 'chargeback', respond_by: 1765600000 } } },
    });
    expect(parsePaymentWebhook('whsec', disputeRaw, signed('whsec', disputeRaw))!.summary).toMatchObject({
      disputeId: 'disp_1',
      disputeAmount: 49900,
      disputeState: 'lost',
      disputeReason: 'goods_not_received',
      disputePhase: 'chargeback',
      disputeRespondBy: 1765600000,
    });
  });
  it('refuses a forged or altered body, a missing signature, and a wrong secret', () => {
    const raw = body({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1' } } } });
    const h = signed('whsec', raw);
    expect(parsePaymentWebhook('whsec', Buffer.from(raw.toString().replace('pay_1', 'pay_9')), h)).toBeNull();
    expect(parsePaymentWebhook('whsec', raw, { 'x-razorpay-event-id': 'evt_1' })).toBeNull();
    expect(parsePaymentWebhook('other', raw, h)).toBeNull();
  });
  it('a delivery without an event id gets one from its body (redeliveries match)', () => {
    const raw = body({ event: 'order.paid', payload: { order: { entity: { id: 'order_1' } } } });
    const h = { 'x-razorpay-signature': hmacHex('whsec', raw) };
    const a = parsePaymentWebhook('whsec', raw, h);
    expect(a?.eventId).toMatch(/^body:/);
    expect(parsePaymentWebhook('whsec', raw, h)?.eventId).toBe(a?.eventId);
    expect(a).toMatchObject({ kind: 'paid', orderId: 'order_1', paymentId: null });
  });
});

describe('the adapter over its REST API (no network: a fake fetch)', () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fake = (reply: unknown, status = 200): typeof fetch =>
    (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify(reply), { status });
    }) as unknown as typeof fetch;
  const cfg = { keyId: 'rzp_test_key', keySecret: 'sec', webhookSecret: null };

  it('creates an order for the amount in paise, with basic auth, and returns the checkout script and key id', async () => {
    const a = new RazorpayPaymentsAdapter(cfg, fake({ id: 'order_9', amount: 399900, currency: 'INR' }));
    const o = await a.createOrder({ amountPaise: 399900, receipt: 'yearly-abc', doctorId: 'd1', planId: 'yearly' });
    expect(o).toMatchObject({ provider: 'razorpay', orderId: 'order_9', keyId: 'rzp_test_key', amountPaise: 399900, currency: 'INR', dev: null });
    expect(o.scriptUrl).toMatch(/^https:\/\/checkout\./);
    const last = calls.at(-1)!;
    expect(last.url).toMatch(/\/v1\/orders$/);
    expect((last.init.headers as Record<string, string>).authorization).toBe(`Basic ${Buffer.from('rzp_test_key:sec').toString('base64')}`);
    expect(JSON.parse(String(last.init.body))).toMatchObject({ amount: 399900, currency: 'INR', notes: { doctor_id: 'd1', plan_id: 'yearly' } });
  });
  it('fails loudly when the gateway refuses', async () => {
    await expect(new RazorpayPaymentsAdapter(cfg, fake({ error: {} }, 401)).createOrder({ amountPaise: 1, receipt: 'r', doctorId: 'd', planId: 'p' })).rejects.toThrow();
  });
  it("reads an order's payments: captured wins, authorized is held (not paid), created is pending, all failed is failed", async () => {
    const status = (items: unknown[]) => new RazorpayPaymentsAdapter(cfg, fake({ items })).orderStatus('order_1');
    expect(await status([{ id: 'pay_1', status: 'failed' }, { id: 'pay_2', status: 'captured' }])).toEqual({ status: 'captured', paymentId: 'pay_2' });
    expect(await status([{ id: 'pay_1', status: 'authorized' }, { id: 'pay_2', status: 'captured' }])).toEqual({ status: 'captured', paymentId: 'pay_2' });
    expect(await status([{ id: 'pay_1', status: 'authorized' }])).toEqual({ status: 'authorized', paymentId: 'pay_1' });
    expect(await status([{ id: 'pay_1', status: 'created' }])).toEqual({ status: 'pending' });
    expect(await status([{ id: 'pay_1', status: 'failed' }])).toEqual({ status: 'failed' });
    expect(await status([])).toEqual({ status: 'open' });
  });
  it('fetches a payment (null when the gateway has none) and captures it for the server amount', async () => {
    const a = new RazorpayPaymentsAdapter(cfg, fake({ id: 'pay_1', status: 'authorized', order_id: 'order_1', amount: 49900, currency: 'INR' }));
    expect(await a.payment('pay_1')).toEqual({ status: 'authorized', orderId: 'order_1', amountPaise: 49900, currency: 'INR' });
    expect(calls.at(-1)!.url).toMatch(/\/v1\/payments\/pay_1$/);
    expect(await new RazorpayPaymentsAdapter(cfg, fake({ error: {} }, 404)).payment('pay_x')).toBeNull();
    await expect(new RazorpayPaymentsAdapter(cfg, fake({ error: {} }, 500)).payment('pay_x')).rejects.toThrow();
    const c = new RazorpayPaymentsAdapter(cfg, fake({ id: 'pay_1', status: 'captured', amount: 49900, currency: 'INR' }));
    expect(await c.capture({ paymentId: 'pay_1', amountPaise: 49900, currency: 'INR' })).toBe(true);
    expect(calls.at(-1)!.url).toMatch(/\/v1\/payments\/pay_1\/capture$/);
    expect(JSON.parse(String(calls.at(-1)!.init.body))).toEqual({ amount: 49900, currency: 'INR' });
    expect(await new RazorpayPaymentsAdapter(cfg, fake({ error: {} }, 502)).capture({ paymentId: 'pay_1', amountPaise: 1, currency: 'INR' })).toBe(false);
  });
  it('a refused capture of a payment already captured (automatic capture) still counts as captured', async () => {
    const replies = [new Response(JSON.stringify({ error: { description: 'already captured' } }), { status: 400 }), new Response(JSON.stringify({ id: 'pay_1', status: 'captured', amount: 1, currency: 'INR' }))];
    const f = (async () => replies.shift()!) as unknown as typeof fetch;
    expect(await new RazorpayPaymentsAdapter(cfg, f).capture({ paymentId: 'pay_1', amountPaise: 1, currency: 'INR' })).toBe(true);
  });
  it('refuses every webhook without a webhook secret', () => {
    const raw = body({ event: 'payment.captured' });
    expect(new RazorpayPaymentsAdapter(cfg, fake({})).parseWebhook(raw, signed('sec', raw))).toBeNull();
  });
});
