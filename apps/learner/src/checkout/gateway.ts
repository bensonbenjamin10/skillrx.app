import type { CheckoutSession } from '@skillrx/contracts';
import { color } from '@skillrx/tokens';
import { isCheckoutScript } from './model';
import type { CheckoutGateway, PayOutcome } from './port';

/** The browser global the gateway's checkout script defines. */
interface GatewayResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface GatewayCheckout {
  open(): void;
  on(event: 'payment.failed', cb: () => void): void;
}
type GatewayCtor = new (options: Record<string, unknown>) => GatewayCheckout;

const loaded = new Map<string, Promise<boolean>>();

/**
 * Loads the checkout script once, from the URL the server sent, and only when that URL is on the checkout host (a
 * compromised or misconfigured server cannot make the app run another script, review L12).
 */
function load(src: string): Promise<boolean> {
  if (!isCheckoutScript(src)) return Promise.resolve(false);
  const known = loaded.get(src);
  if (known) return known;
  const p = new Promise<boolean>((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => {
      loaded.delete(src);
      resolve(false);
    };
    document.head.appendChild(s);
  });
  loaded.set(src, p);
  return p;
}

async function razorpay(session: CheckoutSession): Promise<PayOutcome> {
  if (!session.scriptUrl || !(await load(session.scriptUrl))) return { kind: 'failed' };
  const Ctor = (window as unknown as { Razorpay?: GatewayCtor }).Razorpay;
  if (!Ctor) return { kind: 'failed' };
  return new Promise<PayOutcome>((resolve) => {
    let failed = false;
    let done = false;
    const finish = (o: PayOutcome) => {
      if (done) return;
      done = true;
      resolve(o);
    };
    const checkout = new Ctor({
      key: session.keyId,
      order_id: session.orderId,
      amount: session.amountPaise,
      currency: session.currency,
      name: session.name,
      description: session.description,
      theme: { color: color.teal },
      handler: (r: GatewayResult) => finish({ kind: 'paid', orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
      modal: { ondismiss: () => finish(failed ? { kind: 'failed' } : { kind: 'dismissed' }) },
    });
    // The checkout lets the doctor retry inside it after a failure; a close after one reads as failed.
    checkout.on('payment.failed', () => {
      failed = true;
    });
    checkout.open();
  });
}

/** The local dev gateway (APP_ENV=local only): a browser confirm stands in for the checkout. */
function dev(session: CheckoutSession): Promise<PayOutcome> {
  if (!session.dev) return Promise.resolve({ kind: 'failed' });
  const ok = window.confirm(`Dev checkout: pay ₹${session.amountPaise / 100} for ${session.planName}?`);
  return Promise.resolve(ok ? { kind: 'paid', orderId: session.orderId, ...session.dev } : { kind: 'dismissed' });
}

/** The web: the checkout the server created, in this page. Nothing is prefilled; the gateway asks for what it needs. */
export const gateway: CheckoutGateway = {
  supported: typeof window !== 'undefined' && typeof document !== 'undefined',
  pay: (session) => (session.provider === 'dev' ? dev(session) : razorpay(session)).catch((): PayOutcome => ({ kind: 'failed' })),
};
