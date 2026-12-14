import type { AccountPlan } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useSession } from '../../session/context';
import { yourPlanRow, type YourPlanRow } from './words';

/**
 * The doctor's plan for Me's "Your plan" row, read each time Me opens (so a plan bought or restored a moment ago
 * shows); an earlier read is dropped on opening, never shown stale (review L6). `loading` is true until this opening's
 * read answers, so the row keeps its line's room meanwhile (U6). The free minutes are the plans' (`GET /v1/plans`).
 *
 * TODO(R1-160 review M5): the plan comes from `GET /v1/account/deletion`'s `plan` (name, source, store, renewal and the
 * paid-until moment), which is the delete screen's read. Move to billing's `GET /v1/billing/entitlement` once the server
 * thread adds `store` (and the queued paid-until) to its `Entitlement`, then drop the second `GET /v1/plans` call.
 */
export function useYourPlan(open: boolean): YourPlanRow & { loading: boolean } {
  const { client } = useSession();
  const [read, setRead] = useState<{ state: 'loading' } | { state: 'failed' } | { state: 'ready'; plan: AccountPlan | null; minutes: number | null }>({ state: 'loading' });
  useEffect(() => {
    if (!open) return;
    let live = true;
    setRead({ state: 'loading' });
    const minutes = client.billing
      .plans()
      .then((p) => p.freeMinutesPerDay)
      .catch(() => null);
    void client.account
      .deletion()
      .then(async (d) => {
        const m = await minutes;
        if (live) setRead({ state: 'ready', plan: d.plan, minutes: m });
      })
      .catch(() => live && setRead({ state: 'failed' }));
    return () => {
      live = false;
    };
  }, [client, open]);
  const ready = read.state === 'ready';
  return { ...yourPlanRow(ready ? read.plan : null, ready ? read.minutes : null, ready, Platform.OS), loading: read.state === 'loading' };
}
