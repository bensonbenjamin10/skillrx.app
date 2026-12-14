import type { Entitlement } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../session/context';

export type HeldPlan = { kind: 'checking' } | { kind: 'none' } | { kind: 'held'; entitlement: Entitlement };

/**
 * Whether the doctor already has an open plan that no store bills (a web plan or a grant), read from the server
 * (`GET /v1/billing/entitlement`) each time the plans open in an app that sells through the store (review H1). The
 * store cannot be refused a purchase, and its plan would start at once over the time already paid for, so the plans
 * offer no store purchase over such a plan. A store plan is the store's own concern (it will not sell a second one);
 * a read that fails counts as none (the purchase itself stays the server's to grant).
 */
export function useHeldPlan(active: boolean): HeldPlan {
  const { client } = useSession();
  const [held, setHeld] = useState<HeldPlan>({ kind: 'checking' });
  useEffect(() => {
    if (!active) return;
    let live = true;
    setHeld({ kind: 'checking' });
    client.billing
      .entitlement()
      .then(({ entitlement: e }) => live && setHeld(e.active && e.source !== null && e.source !== 'store' ? { kind: 'held', entitlement: e } : { kind: 'none' }))
      .catch(() => live && setHeld({ kind: 'none' }));
    return () => {
      live = false;
    };
  }, [client, active]);
  return active ? held : { kind: 'none' };
}
