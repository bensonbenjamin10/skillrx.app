import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { planChanged } from '../../checkout/planChanged';
import { useSession } from '../../session/context';
import { readYourPlan, type YourPlanRead } from './readYourPlan';
import { yourPlanRow, type YourPlanRow } from './words';

/**
 * The doctor's plan for Me's "Your plan" row, from billing's `GET /v1/billing/entitlement` (`yourPlan`, R1-180): read
 * again with each `turn` (each time the page has loaded again: back in front, back online, back from the store), and
 * after a purchase or a restore on this device (`planChanged`). The last answer stays on the row meanwhile. `loading`
 * is true until the first answer, so the row keeps its line's room (U6).
 */
export function useYourPlan(turn: unknown): YourPlanRow & { loading: boolean } {
  const { client } = useSession();
  const changed = useSyncExternalStore(planChanged.subscribe, planChanged.get, planChanged.get);
  const [read, setRead] = useState<{ state: 'loading' } | { state: 'failed' } | ({ state: 'ready' } & YourPlanRead)>({ state: 'loading' });
  useEffect(() => {
    let live = true;
    readYourPlan(client.billing).then(
      (r) => live && setRead({ state: 'ready', ...r }),
      // What it said last stays; with nothing said yet the row opens the plans.
      () => live && setRead((r) => (r.state === 'ready' ? r : { state: 'failed' })),
    );
    return () => {
      live = false;
    };
  }, [client, turn, changed]);
  const ready = read.state === 'ready';
  return { ...yourPlanRow(ready ? read.plan : null, ready ? read.minutes : null, ready, Platform.OS), loading: read.state === 'loading' };
}
