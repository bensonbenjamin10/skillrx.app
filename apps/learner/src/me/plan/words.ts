import type { AccountPlan } from '@skillrx/contracts';
import { dateLabel } from '../../checkout/model';
import type { Store } from '../deletion/manageSubscription';

/** The store's own name, as the row ends: "· App Store", "· Google Play". */
const STORE_LABEL: Record<Store, string> = { app_store: 'App Store', play_store: 'Google Play' };

/**
 * Me's first row, "Your plan" (R1-160 rule 11, board MePlan): its quiet line and where a tap goes. `plans`: the plans
 * (reason browse), which carry Restore purchases in the apps; `store`: the store's own subscriptions page, where a store
 * plan is changed or cancelled.
 */
export interface YourPlanRow {
  detail: string | null;
  opens: 'plans' | 'store';
  store: Store | null;
}

/**
 * The row's words from the server's plan (null: free). Free: "Free · 15 minutes a day · see plans". A store plan:
 * "Yearly · renews 11 Dec 2027 · App Store", or "open until …" once cancelled. A web plan, paid once a year:
 * "Yearly · paid until 11 Dec 2027" (a tap pays the next year early). A plan given by support: "open until …".
 * `loaded` false (not read yet, or the read failed): the row says nothing it does not know and opens the plans.
 */
export function yourPlanRow(plan: AccountPlan | null, freeMinutes: number | null, loaded: boolean): YourPlanRow {
  if (!loaded) return { detail: null, opens: 'plans', store: null };
  if (!plan) return { detail: freeMinutes ? `Free · ${freeMinutes} minutes a day · see plans` : 'Free · see plans', opens: 'plans', store: null };
  const when = dateLabel(plan.paidUntil);
  if (plan.source === 'store') {
    const by = plan.store ? ` · ${STORE_LABEL[plan.store]}` : '';
    return { detail: `${plan.name} · ${plan.willRenew ? 'renews' : 'open until'} ${when}${by}`, opens: 'store', store: plan.store };
  }
  if (plan.source === 'web') return { detail: `${plan.name} · paid until ${when}`, opens: 'plans', store: null };
  return { detail: `${plan.name} · open until ${when}`, opens: 'plans', store: null };
}
