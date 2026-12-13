import { createHmac, timingSafeEqual } from 'node:crypto';
import type { EventSummary, PaymentEvent, PaymentEventKind } from '../../modules/billing';

/**
 * Razorpay's signatures (docs: "Payment verification" and "Validate webhooks"), both HMAC-SHA256 in lowercase hex:
 * - the checkout's result: HMAC(key secret, `${order_id}|${razorpay_payment_id}`), sent as razorpay_signature;
 * - a webhook: HMAC(webhook secret, the raw request body), sent in the X-Razorpay-Signature header.
 * Shared by the Razorpay adapter and the local dev gateway, which speaks the same protocol with a dev secret.
 */
export const hmacHex = (secret: string, data: string | Buffer): string => createHmac('sha256', secret).update(data).digest('hex');

/** Constant-time comparison of two hex signatures; false for anything malformed. */
export function sameSignature(expected: string, given: string): boolean {
  if (!/^[0-9a-f]+$/i.test(given) || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(given.toLowerCase(), 'hex'));
}

export const signPayment = (secret: string, orderId: string, paymentId: string): string => hmacHex(secret, `${orderId}|${paymentId}`);

export const paymentSignatureValid = (secret: string, p: { orderId: string; paymentId: string; signature: string }): boolean =>
  sameSignature(signPayment(secret, p.orderId, p.paymentId), p.signature);

const header = (h: Record<string, string | string[] | undefined>, name: string): string | undefined => {
  const v = h[name] ?? h[name.toLowerCase()];
  return Array.isArray(v) ? v[0] : v;
};

/**
 * Gateway event types and what they mean to us (docs: "Payments", "Refunds" and "Disputes" webhooks). Only a processed
 * refund and a lost dispute can end a plan; a refund merely created, a dispute opened (it may be won) or won are
 * recorded and ignored (review M1, M2).
 */
const KINDS: Record<string, PaymentEventKind> = {
  'payment.captured': 'paid',
  'order.paid': 'paid',
  'payment.failed': 'failed',
  'refund.processed': 'refund',
  'payment.dispute.lost': 'dispute_lost',
};

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {});
const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/**
 * A refund is full when the payment's refunded amount reaches its amount (refund.* events carry the payment entity:
 * `amount`, `amount_refunded`, `refund_status`); without the payment entity, when the refund's own amount does.
 */
function isFullRefund(payment: Obj, refund: Obj): boolean {
  if (payment.refund_status === 'full') return true;
  const amount = num(payment.amount);
  const refunded = num(payment.amount_refunded);
  if (amount !== null && refunded !== null) return refunded >= amount;
  const own = num(refund.amount);
  return amount !== null && own !== null && own >= amount;
}

/**
 * What is kept of a webhook: the ids a dispute is settled on, the amounts, statuses and the event's time. Named field
 * by field so nothing else of the body can follow: the payment entity also carries the payer's `contact`, `email`,
 * `vpa`, card, bank and wallet, `acquirer_data` and `notes`, and none of them is recorded. `method` is the kind of
 * instrument (upi, card), never the instrument.
 */
function summaryOf(type: string, body: Obj, e: { orderId: string | null; paymentId: string | null }, payment: Obj, order: Obj, refund: Obj, dispute: Obj): EventSummary {
  return {
    event: type,
    createdAt: num(body.created_at),
    orderId: e.orderId,
    paymentId: e.paymentId,
    amount: num(payment.amount) ?? num(order.amount),
    currency: str(payment.currency) ?? str(order.currency),
    status: str(payment.status) ?? str(order.status),
    method: str(payment.method),
    errorCode: str(payment.error_code),
    amountRefunded: num(payment.amount_refunded),
    refundStatus: str(payment.refund_status),
    refundId: str(refund.id),
    refundAmount: num(refund.amount),
    refundState: str(refund.status),
    disputeId: str(dispute.id),
    disputeAmount: num(dispute.amount),
    disputeState: str(dispute.status),
    disputeReason: str(dispute.reason_code),
    disputePhase: str(dispute.phase),
    disputeRespondBy: num(dispute.respond_by),
  };
}

/**
 * A webhook as our PaymentEvent, when its signature over the raw body is right; else null. The event id is the
 * X-Razorpay-Event-Id header (the same on every redelivery), or the body's hash if a delivery lacks it.
 */
export function parsePaymentWebhook(secret: string, rawBody: Buffer, headers: Record<string, string | string[] | undefined>): PaymentEvent | null {
  const given = header(headers, 'x-razorpay-signature');
  if (!given || !sameSignature(hmacHex(secret, rawBody), given)) return null;
  let body: Obj;
  try {
    body = obj(JSON.parse(rawBody.toString('utf8')));
  } catch {
    return null;
  }
  const type = str(body.event) ?? 'unknown';
  const p = obj(body.payload);
  const payment = obj(obj(p.payment).entity);
  const order = obj(obj(p.order).entity);
  const refund = obj(obj(p.refund).entity);
  const dispute = obj(obj(p.dispute).entity);
  // A refund's or a dispute's own payment id wins: it names the payment the money came back from.
  const paymentId = str(refund.payment_id) ?? str(dispute.payment_id) ?? str(payment.id);
  const orderId = str(payment.order_id) ?? str(order.id);
  return {
    eventId: header(headers, 'x-razorpay-event-id') ?? `body:${hmacHex('event-id', rawBody)}`,
    type,
    kind: KINDS[type] ?? 'ignored',
    orderId,
    paymentId,
    fullRefund: isFullRefund(payment, refund),
    summary: summaryOf(type, body, { orderId, paymentId }, payment, order, refund, dispute),
  };
}
