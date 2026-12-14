import type { AccountPlan } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { yourPlanRow, type YourPlanRow } from './words';

/**
 * The doctor's plan for Me's "Your plan" row, read each time Me opens (so a plan bought or restored a moment ago
 * shows). The plan is the server's (`GET /v1/account/deletion`'s `plan`: name, source, store, renewal and the paid-until
 * moment; billing's own entitlement read does not say which store). The free minutes are the plans' (`GET /v1/plans`).
 */
export function useYourPlan(open: boolean): YourPlanRow {
  const { client } = useSession();
  const [read, setRead] = useState<{ plan: AccountPlan | null; minutes: number | null } | null>(null);
  useEffect(() => {
    if (!open) return;
    let live = true;
    const minutes = client.billing
      .plans()
      .then((p) => p.freeMinutesPerDay)
      .catch(() => null);
    void client.account
      .deletion()
      .then(async (d) => live && setRead({ plan: d.plan, minutes: await minutes }))
      .catch(() => live && setRead(null));
    return () => {
      live = false;
    };
  }, [client, open]);
  return yourPlanRow(read?.plan ?? null, read?.minutes ?? null, !!read);
}
