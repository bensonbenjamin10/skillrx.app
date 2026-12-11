import type { CheckoutSession, Entitlement } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { gateway } from './gateway';
import { isOffline, isStorePlanActive } from './model';

/** How often a pending payment is checked, and for how long before the app stops asking (the server keeps listening). */
const POLL_MS = 3_000;
const POLL_FOR_MS = 15 * 60_000;

export type SubscribePhase =
  | { kind: 'idle' }
  /** Creating the checkout, the checkout open, or the server confirming the payment. */
  | { kind: 'busy' }
  /** A payment in progress (UPI waiting for the bank): the app checks every few seconds; the doctor may keep reading. */
  | { kind: 'pending'; since: number }
  | { kind: 'failed' }
  /** The doctor's App Store or Google Play plan already renews: no web purchase on top of it. */
  | { kind: 'storeActive' }
  | { kind: 'done'; entitlement: Entitlement };

export interface Subscribe {
  /** This app can take a payment here (the web); false on native until store purchase exists. */
  supported: boolean;
  phase: SubscribePhase;
  start: (planId: string) => void;
  /** Try again (or another method) with the last plan. */
  retry: () => void;
}

/**
 * Buying a plan on the web (spine step 13). The server creates the checkout at the plan's price; the gateway's checkout
 * takes the payment; the server checks its signature and grants the plan, and only then is it `done`. A doctor who
 * closes the checkout has cancelled (no error) unless the gateway holds a payment in progress, which is `pending` and
 * checked until it clears. `onDone` runs once with the plan: the caller reads the meter again, so the reader opens
 * without a restart.
 */
export function useSubscribe(onDone: (e: Entitlement) => void): Subscribe {
  const { client } = useSession();
  const [phase, setPhase] = useState<SubscribePhase>({ kind: 'idle' });
  const lastPlan = useRef<string | null>(null);
  const order = useRef<string | null>(null);
  const live = useRef(true);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => () => void (live.current = false), []);

  const finish = useCallback((e: Entitlement) => {
    if (!live.current) return;
    setPhase({ kind: 'done', entitlement: e });
    done.current(e);
  }, []);

  /** Where the server holds the order now; `paid` finishes. */
  const check = useCallback(
    async (orderId: string): Promise<'open' | 'pending' | 'paid' | 'failed' | 'unknown'> => {
      try {
        const r = await client.billing.checkoutStatus({ orderId });
        if (r.status === 'paid' && r.entitlement.active) finish(r.entitlement);
        return r.status;
      } catch {
        return 'unknown';
      }
    },
    [client, finish],
  );

  const start = useCallback(
    (planId: string) => {
      lastPlan.current = planId;
      setPhase({ kind: 'busy' });
      void (async () => {
        let session: CheckoutSession;
        try {
          session = (await client.billing.checkout({ planId })).checkout;
        } catch (e) {
          if (live.current) setPhase(isStorePlanActive(e) ? { kind: 'storeActive' } : { kind: 'failed' });
          return;
        }
        order.current = session.orderId;
        const outcome = await gateway.pay(session);
        if (!live.current) return;
        if (outcome.kind === 'paid') {
          try {
            const r = await client.billing.verifyPayment({ orderId: outcome.orderId, paymentId: outcome.paymentId, signature: outcome.signature });
            if (r.entitlement.active) return finish(r.entitlement);
            // Paid but not yet captured by the server: it finishes on the gateway's word, so keep checking.
            if (r.pending) return setPhase({ kind: 'pending', since: Date.now() });
          } catch (e) {
            // Lost on the way back: the payment may be through; ask the server about the order instead.
            if (isOffline(e)) return setPhase({ kind: 'pending', since: Date.now() });
          }
          return setPhase({ kind: 'failed' });
        }
        if (outcome.kind === 'failed') return setPhase({ kind: 'failed' });
        const s = await check(session.orderId);
        if (s === 'paid') return;
        setPhase(s === 'pending' ? { kind: 'pending', since: Date.now() } : s === 'failed' ? { kind: 'failed' } : { kind: 'idle' });
      })();
    },
    [check, client, finish],
  );

  // While pending, check the order every few seconds until it is paid or fails.
  const pendingSince = phase.kind === 'pending' ? phase.since : null;
  useEffect(() => {
    if (pendingSince === null || !order.current) return;
    const orderId = order.current;
    const timer = setInterval(() => {
      if (Date.now() - pendingSince > POLL_FOR_MS) return clearInterval(timer);
      void check(orderId).then((s) => {
        if (s === 'failed' && live.current) setPhase({ kind: 'failed' });
      });
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [pendingSince, check]);

  const retry = useCallback(() => {
    if (lastPlan.current) start(lastPlan.current);
  }, [start]);

  return { supported: gateway.supported, phase, start, retry };
}
