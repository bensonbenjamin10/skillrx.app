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
 * (pure). The screen warns about money, so the answer is the plan whose money is at stake:
 *
 * - a store plan that is running and renews wins over everything else (the store goes on charging after the account
 *   is gone, until the doctor cancels it there);
 * - otherwise a web plan, running or still to start, wins over a grant and over a store plan that was cancelled: its
 *   time left is what the doctor loses ("the time left is not refunded"). Web plans bought one after another are one
 *   answer, named as the first of them and paid until the last one ends (PR 73 review, L2);
 * - otherwise it is the running plan that lasts longest, as everywhere else in billing.
 */
export function accountPlan(plans: readonly PaidPlan[], now: Date): Omit<PaidPlan, 'status' | 'periodStart' | 'periodEnd'> & { paidUntil: Date } | null {
  const open = plans.filter((p) => p.periodEnd > now);
  const running = open.filter((p) => p.periodStart <= now);
  const longest = (list: readonly PaidPlan[]) => [...list].sort((a, b) => b.periodEnd.getTime() - a.periodEnd.getTime())[0];
  const renewing = longest(running.filter((p) => p.source === 'store' && p.status === 'active' && p.willRenew));
  const web = [...open.filter((p) => p.source === 'web')].sort((a, b) => a.periodStart.getTime() - b.periodStart.getTime());
  const current = renewing ?? web[0] ?? longest(running) ?? longest(open);
  if (!current) return null;
  const paidUntil = current.source === 'web' ? longest(web)!.periodEnd : current.periodEnd;
  return { plan: current.plan, source: current.source, store: current.source === 'store' ? current.store : null, willRenew: current.willRenew, paidUntil };
}
