import type { StoreName } from './subscription';

/** A plan that is open or still to start: paid for, and not over. */
export interface PaidPlan {
  plan: string;
  source: 'store' | 'web' | 'grant';
  store: StoreName | null;
  status: 'active' | 'cancelled';
  willRenew: boolean;
  periodStart: Date;
  periodEnd: Date;
}

/**
 * The one plan the "Delete my account" screen speaks of, from everything the doctor has paid for that is not over
 * (pure). The screen must warn about money that will still be taken, so:
 *
 * - a store plan that is running and renews wins over everything else (the store goes on charging after the account
 *   is gone, until the doctor cancels it there);
 * - otherwise it is the running plan that lasts longest, as everywhere else in billing; and web plans bought one
 *   after another are one answer, paid until the last one ends ("the time left is not refunded" is about all of it).
 */
export function accountPlan(plans: readonly PaidPlan[], now: Date): Omit<PaidPlan, 'status' | 'periodStart' | 'periodEnd'> & { paidUntil: Date } | null {
  const running = plans.filter((p) => p.periodStart <= now && p.periodEnd > now);
  const longest = (list: readonly PaidPlan[]) => [...list].sort((a, b) => b.periodEnd.getTime() - a.periodEnd.getTime())[0];
  const renewing = longest(running.filter((p) => p.source === 'store' && p.status === 'active' && p.willRenew));
  const current = renewing ?? longest(running) ?? longest(plans.filter((p) => p.periodEnd > now));
  if (!current) return null;
  const lastWeb = longest(plans.filter((p) => p.source === 'web' && p.periodEnd > now));
  const paidUntil = current.source === 'web' && lastWeb ? lastWeb.periodEnd : current.periodEnd;
  return { plan: current.plan, source: current.source, store: current.source === 'store' ? current.store : null, willRenew: current.willRenew, paidUntil };
}
