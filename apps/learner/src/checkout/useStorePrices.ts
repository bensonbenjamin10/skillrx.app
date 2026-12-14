import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { store } from './store/store';
import type { StorePrices } from './store/port';
import { PRICE_WAIT_MS, withTimeout } from './storeWords';

export type StorePricesLoad = { kind: 'off' } | { kind: 'loading' } | StorePrices;

/**
 * The store's prices for the plans (R1-160, rules 1 and 2), asked when the plans open in an app that sells through the
 * store. The plans draw at once; only the prices wait, at most `PRICE_WAIT_MS`, then the store counts as not reached
 * (Try again asks again). Prices once read are kept for the next opening.
 */
export function useStorePrices(active: boolean): { load: StorePricesLoad; retry: () => void } {
  const { doctor } = useSession();
  const [load, setLoad] = useState<StorePricesLoad>({ kind: 'off' });
  const [attempt, setAttempt] = useState(0);
  const doctorId = doctor?.id ?? null;
  useEffect(() => {
    if (!active || !doctorId) return;
    let live = true;
    setLoad((l) => (l.kind === 'prices' ? l : { kind: 'loading' }));
    void withTimeout(store.prices(doctorId), PRICE_WAIT_MS, { kind: 'unreachable' } as StorePrices).then((r) => {
      if (!live) return;
      // A late or failed answer never takes away prices already shown.
      setLoad((l) => (l.kind === 'prices' && r.kind !== 'prices' ? l : r));
    });
    return () => {
      live = false;
    };
  }, [active, doctorId, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { load: active ? load : { kind: 'off' }, retry };
}
