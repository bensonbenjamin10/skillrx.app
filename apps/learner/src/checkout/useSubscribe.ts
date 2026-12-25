import type { CheckoutSession, DailyMinutes, Entitlement, Plan } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { gateway } from './gateway';
import { isOffline, isStorePlanActive } from './model';
import { planChanged } from './planChanged';
import { FINISHES_KEY } from '../meter/dates/useFinishes';
import { forgetLoad, forgetLoads } from '../states/lastLoad';
import { afterRestore } from './restore';
import { store } from './store/store';

/**
 * How often a pending payment is checked, and for how long before the app stops asking (the server keeps listening).
 * A store purchase has no order to read back, and Ask to Buy can take days: it is checked every 30 s after that
 * instead of stopping, for as long as the screen is open.
 */
const POLL_MS = 3_000;
const POLL_FOR_MS = 15 * 60_000;
const SLOW_POLL_MS = 30_000;
/**
 * How long "Found your plan. Opening it…" waits for the server before it says it is still confirming, with Try again
 * (review M2). A store purchase's confirm has no limit of its own (Ask to Buy), so this is the plain 30 s.
 */
export const RESTORE_CONFIRM_MS = 30_000;

/** The plan is open: her daily time is saved within this, or her pages open at the one she had. */
const SAVE_TIME_MS = 5_000;

export type SubscribePhase =
  | { kind: 'idle' }
  /** Creating the checkout, the checkout open, or the server confirming the payment. */
  | { kind: 'busy' }
  /**
   * A payment in progress: UPI waiting for the bank (`via: 'web'`), or a store purchase the server has not heard of yet
   * (`via: 'store'`), or a plan Restore purchases found that the server has not opened yet (`via: 'restore'`). The app
   * checks every few seconds; the doctor may keep reading.
   */
  | { kind: 'pending'; since: number; via: 'web' | 'store' | 'restore' }
  /**
   * A plan Restore purchases found that the server has not opened within `RESTORE_CONFIRM_MS`: the store's built
   * "confirming" words with Try again (restore again); buying and Restore work again. Checked every 30 s meanwhile.
   */
  | { kind: 'restoreSlow'; since: number }
  /** Restore purchases is asking the store (R1-160). */
  | { kind: 'restoring' }
  /** The store has no SkillRx subscription on this store account. */
  | { kind: 'restoreNothing' }
  /** The store could not be asked; nothing was charged. */
  | { kind: 'restoreFailed' }
  | { kind: 'failed' }
  /** The doctor's App Store or Google Play plan already renews: no web purchase on top of it. */
  | { kind: 'storeActive' }
  /** This store account's subscription belongs to another SkillRx doctor (RevenueCat: receipt already in use). */
  | { kind: 'otherAccount' }
  | { kind: 'done'; entitlement: Entitlement };

export interface Subscribe {
  /** This app can take a payment here: web checkout on the web, the store on a native build with its keys set. */
  supported: boolean;
  /** `store`: App Store / Google Play (native); `web`: web checkout. */
  via: 'web' | 'store';
  phase: SubscribePhase;
  /** `dailyMinutes`: the daily time the plan sets once it opens (the Plans page, R1-301); null leaves hers as it is. */
  start: (plan: Pick<Plan, 'id' | 'period'>, dailyMinutes?: DailyMinutes | null) => void;
  /** The daily time sent with the purchase now on its way, saved when it opens; null: none. */
  dailyMinutes: DailyMinutes | null;
  /** Try again (or another method) with the last plan, and the daily time chosen now. */
  retry: (dailyMinutes: DailyMinutes | null) => void;
  /** Restore purchases is offered: a native build with the store keys set (R1-160, rule 4). */
  canRestore: boolean;
  /** Asks the store for this store account's plan; a found one opens once the server confirms it (rule 5). */
  restore: () => void;
}

/**
 * Buying a plan on the web (spine step 13). The server creates the checkout at the plan's price; the gateway's checkout
 * takes the payment; the server checks its signature and grants the plan, and only then is it `done`. A doctor who
 * closes the checkout has cancelled (no error) unless the gateway holds a payment in progress, which is `pending` and
 * checked until it clears. `onDone` runs once with the plan: the caller reads the meter again, so the reader opens
 * without a restart.
 */
export function useSubscribe(onDone: (e: Entitlement) => void): Subscribe {
  const { client, doctor } = useSession();
  const [phase, setPhase] = useState<SubscribePhase>({ kind: 'idle' });
  const lastPlan = useRef<Pick<Plan, 'id' | 'period'> | null>(null);
  /** What Try again repeats: the last purchase, or a restore (review U2). */
  const lastAction = useRef<'buy' | 'restore'>('buy');
  /** A purchase or restore is talking to the store or the gateway: a second tap in the same frame does nothing (L3). */
  const inFlight = useRef(false);
  const order = useRef<string | null>(null);
  /** The daily time she chose with the plan, saved when it opens and never before. */
  const time = useRef<DailyMinutes | null>(null);
  const live = useRef(true);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => () => void (live.current = false), []);

  const finish = useCallback(
    async (e: Entitlement) => {
      const dailyMinutes = time.current;
      time.current = null;
      if (dailyMinutes) {
        // Before the pages read again, so none of them paints the old time. Her plan is open whatever becomes of it.
        const saved = client.path.updateProfile({ dailyMinutes }).then(forgetLoads, () => undefined);
        await Promise.race([saved, new Promise((r) => setTimeout(r, SAVE_TIME_MS))]);
      }
      planChanged.bump();
      forgetLoad(FINISHES_KEY); // free reading is behind her
      if (!live.current) return;
      setPhase({ kind: 'done', entitlement: e });
      done.current(e);
    },
    [client],
  );

  /** Where the server holds the order now; `paid` finishes. */
  const check = useCallback(
    async (orderId: string): Promise<'open' | 'pending' | 'paid' | 'failed' | 'unknown'> => {
      try {
        const r = await client.billing.checkoutStatus({ orderId });
        if (r.status === 'paid' && r.entitlement.active) await finish(r.entitlement);
        return r.status;
      } catch {
        return 'unknown';
      }
    },
    [client, finish],
  );

  /** The server's word on the doctor's plan, for a store purchase (the webhook grants it). */
  const checkStore = useCallback(async (): Promise<'paid' | 'unknown'> => {
    try {
      const r = await client.billing.entitlement();
      if (r.entitlement.active) {
        await finish(r.entitlement);
        return 'paid';
      }
    } catch {
      // keep checking
    }
    return 'unknown';
  }, [client, finish]);

  const startStore = useCallback(
    (period: Plan['period']) => {
      if (!doctor) return setPhase({ kind: 'failed' });
      inFlight.current = true;
      setPhase({ kind: 'busy' });
      void (async () => {
        const outcome = await store.purchase(period, doctor.id);
        inFlight.current = false;
        if (!live.current) return;
        if (outcome === 'cancelled') return setPhase({ kind: 'idle' });
        if (outcome === 'failed') return setPhase({ kind: 'failed' });
        if (outcome === 'otherAccount') return setPhase({ kind: 'otherAccount' });
        if ((await checkStore()) === 'paid') return;
        if (live.current) setPhase({ kind: 'pending', since: Date.now(), via: 'store' });
      })();
    },
    [checkStore, doctor],
  );

  const restore = useCallback(() => {
    if (inFlight.current) return;
    lastAction.current = 'restore';
    time.current = null; // a plan she already had changes nothing of hers
    if (!doctor || !store.supported) return setPhase({ kind: 'restoreFailed' });
    inFlight.current = true;
    setPhase({ kind: 'restoring' });
    void (async () => {
      const next = afterRestore(await store.restore(doctor.id), Date.now());
      inFlight.current = false;
      if (!live.current) return;
      // Found: the server may already hold the plan (an earlier webhook, a transfer); otherwise it is checked as after a purchase.
      if (next.kind === 'pending' && (await checkStore()) === 'paid') return;
      if (live.current) setPhase(next.kind === 'pending' ? { ...next, since: Date.now() } : next);
    })();
  }, [checkStore, doctor]);

  const start = useCallback(
    (plan: Pick<Plan, 'id' | 'period'>, dailyMinutes: DailyMinutes | null = null) => {
      if (inFlight.current) return;
      time.current = dailyMinutes;
      lastPlan.current = plan;
      lastAction.current = 'buy';
      if (store.supported) return startStore(plan.period);
      const planId = plan.id;
      inFlight.current = true;
      setPhase({ kind: 'busy' });
      void (async () => {
        let session: CheckoutSession;
        try {
          session = (await client.billing.checkout({ planId })).checkout;
        } catch (e) {
          inFlight.current = false;
          if (live.current) setPhase(isStorePlanActive(e) ? { kind: 'storeActive' } : { kind: 'failed' });
          return;
        }
        order.current = session.orderId;
        const outcome = await gateway.pay(session);
        inFlight.current = false;
        if (!live.current) return;
        if (outcome.kind === 'paid') {
          try {
            const r = await client.billing.verifyPayment({ orderId: outcome.orderId, paymentId: outcome.paymentId, signature: outcome.signature });
            if (r.entitlement.active) return await finish(r.entitlement);
            // Paid but not yet captured by the server: it finishes on the gateway's word, so keep checking.
            if (r.pending) return setPhase({ kind: 'pending', since: Date.now(), via: 'web' });
          } catch (e) {
            // Lost on the way back: the payment may be through; ask the server about the order instead.
            if (isOffline(e)) return setPhase({ kind: 'pending', since: Date.now(), via: 'web' });
          }
          return setPhase({ kind: 'failed' });
        }
        if (outcome.kind === 'failed') return setPhase({ kind: 'failed' });
        const s = await check(session.orderId);
        if (s === 'paid') return;
        setPhase(s === 'pending' ? { kind: 'pending', since: Date.now(), via: 'web' } : s === 'failed' ? { kind: 'failed' } : { kind: 'idle' });
      })();
    },
    [check, client, finish, startStore],
  );

  // While pending, check the order every few seconds until it is paid or fails.
  const pendingSince = phase.kind === 'pending' || phase.kind === 'restoreSlow' ? phase.since : null;
  const pendingVia = phase.kind === 'pending' ? phase.via : phase.kind === 'restoreSlow' ? 'restoreSlow' : null;
  useEffect(() => {
    if (pendingSince === null) return;
    if (pendingVia === 'web' && !order.current) return;
    const orderId = order.current;
    let last = pendingVia === 'restoreSlow' ? Date.now() : 0;
    // One check at a time: a read on a slow line can now take up to 30 s with its retries, longer than a tick.
    let busy = false;
    const once = (run: () => Promise<unknown>) => {
      if (busy) return;
      busy = true;
      void run()
        .catch(() => undefined)
        .finally(() => {
          busy = false;
        });
    };
    const timer = setInterval(() => {
      // A found plan the server has not opened in time: say so, with Try again (M2); keep checking slowly.
      if (pendingVia === 'restore' && Date.now() - pendingSince > RESTORE_CONFIRM_MS) {
        clearInterval(timer);
        if (live.current) setPhase({ kind: 'restoreSlow', since: Date.now() });
        return;
      }
      const late = pendingVia === 'restoreSlow' || Date.now() - pendingSince > POLL_FOR_MS;
      if (pendingVia !== 'web') {
        if (late && Date.now() - last < SLOW_POLL_MS) return;
        last = Date.now();
        return once(checkStore);
      }
      if (late) return clearInterval(timer);
      once(() =>
        check(orderId as string).then((s) => {
          if (s === 'failed' && live.current) setPhase({ kind: 'failed' });
        }),
      );
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [pendingSince, pendingVia, check, checkStore]);

  const retry = useCallback((dailyMinutes: DailyMinutes | null) => {
    if (lastAction.current === 'restore') return restore();
    if (lastPlan.current) start(lastPlan.current, dailyMinutes);
  }, [restore, start]);

  return { supported: store.supported || gateway.supported, via: store.supported ? 'store' : 'web', phase, start, dailyMinutes: time.current, retry, canRestore: store.supported, restore };
}
