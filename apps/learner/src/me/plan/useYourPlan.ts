import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { planChanged } from '../../checkout/planChanged';
import { useSession } from '../../session/context';
import { readYourPlan, type YourPlanRead } from './readYourPlan';
import { yourPlanRow, type YourPlanRow } from './words';

/**
 * The doctor's plan for Me's "Your plan" row, from billing's `GET /v1/billing/entitlement` (`yourPlan`, R1-180): read
 * each time Me opens, and again after a purchase or a restore on this device (`planChanged`), so a plan bought or
 * restored a moment ago shows; an earlier read is dropped, never shown stale (review L6). `loading` is true until this
 * read answers, so the row keeps its line's room meanwhile (U6).
 */
export function useYourPlan(open: boolean): YourPlanRow & { loading: boolean } {
  const { client } = useSession();
  const changed = useSyncExternalStore(planChanged.subscribe, planChanged.get, planChanged.get);
  const [read, setRead] = useState<{ state: 'loading' } | { state: 'failed' } | ({ state: 'ready' } & YourPlanRead)>({ state: 'loading' });
  useEffect(() => {
    if (!open) return;
    let live = true;
    setRead({ state: 'loading' });
    readYourPlan(client.billing).then(
      (r) => live && setRead({ state: 'ready', ...r }),
      () => live && setRead({ state: 'failed' }),
    );
    return () => {
      live = false;
    };
  }, [client, open, changed]);
  const ready = read.state === 'ready';
  return { ...yourPlanRow(ready ? read.plan : null, ready ? read.minutes : null, ready, Platform.OS), loading: read.state === 'loading' };
}
