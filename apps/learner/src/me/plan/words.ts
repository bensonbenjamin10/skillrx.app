import type { AccountPlan } from '@skillrx/contracts';
import { dateLabel } from '../../checkout/model';
import type { Store } from '../deletion/manageSubscription';

/** The store's own name, as the row ends: "· App Store", "· Google Play". */
const STORE_LABEL: Record<Store, string> = { app_store: 'App Store', play_store: 'Google Play' };

/** The store each app sells through; the web sells through none. */
const STORE_OF: Partial<Record<string, Store>> = { ios: 'app_store', android: 'play_store' };

/**
 * Me's first row, "Your plan" (R1-160 rule 11, board MePlan): its quiet line and where a tap goes. `plans`: the plans
 * (reason browse), which carry Restore purchases in the apps; `store`: the store's own subscriptions page, where a store
 * plan is changed or cancelled; `none`: the row is information only (no chevron, no press).
 */
export interface YourPlanRow {
  detail: string | null;
  opens: 'plans' | 'store' | 'none';
  store: Store | null;
}

/**
 * The row's words from the server's plan (null: free), on this platform (`os`: Platform.OS). Free: "Free · 15 minutes
 * a day · see plans". A store plan: "Yearly · renews 11 Dec 2027 · App Store", or "open until …" once cancelled; it
 * opens that store's page only on that store's own device (on the web or the other platform the line names the store
 * and opens nothing, review L5). A web plan, paid once a year: "Yearly · paid until 11 Dec 2027"; on the web a tap
 * pays the next year early, in the apps it opens nothing, because the apps' plans sell a store subscription that would
 * start over the year already paid (review H1). A plan given by support: "open until …", the same way.
 * `loaded` false (not read yet, or the read failed): the row says nothing it does not know and opens the plans.
 */
export function yourPlanRow(plan: AccountPlan | null, freeMinutes: number | null, loaded: boolean, os: string): YourPlanRow {
  if (!loaded) return { detail: null, opens: 'plans', store: null };
  if (!plan) return { detail: freeMinutes ? `Free · ${freeMinutes} minutes a day · see plans` : 'Free · see plans', opens: 'plans', store: null };
  const when = dateLabel(plan.paidUntil);
  const here = STORE_OF[os] ?? null;
  if (plan.source === 'store') {
    const by = plan.store ? ` · ${STORE_LABEL[plan.store]}` : '';
    const manageable = here !== null && (plan.store ?? here) === here;
    return { detail: `${plan.name} · ${plan.willRenew ? 'renews' : 'open until'} ${when}${by}`, opens: manageable ? 'store' : 'none', store: plan.store };
  }
  const opens = here ? 'none' : 'plans';
  if (plan.source === 'web') return { detail: `${plan.name} · paid until ${when}`, opens, store: null };
  return { detail: `${plan.name} · open until ${when}`, opens, store: null };
}
