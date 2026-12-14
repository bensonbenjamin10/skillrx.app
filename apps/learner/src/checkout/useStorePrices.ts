import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { store } from './store/store';
import type { StorePrices } from './store/port';
import { PRICE_WAIT_MS } from './storeWords';

export type StorePricesLoad = { kind: 'off' } | { kind: 'loading' } | StorePrices;

/**
 * The store's prices for the plans (R1-160, rules 1 and 2), asked when the plans open in an app that sells through the
 * store. The plans draw at once; only the prices wait, at most `PRICE_WAIT_MS`, then the store counts as not reached
 * (Try again asks again). The request is kept after that: prices that arrive late still replace the notice (review
 * L2). Prices once read are kept for the next opening; anything else starts again from loading when the plans reopen.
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
    const late = setTimeout(() => live && setLoad((l) => (l.kind === 'loading' ? { kind: 'unreachable' } : l)), PRICE_WAIT_MS);
    void store.prices(doctorId).then((r) => {
      clearTimeout(late);
      if (!live) return;
      // A failed answer never takes away prices already shown.
      setLoad((l) => (l.kind === 'prices' && r.kind !== 'prices' ? l : r));
    });
    return () => {
      live = false;
      clearTimeout(late);
      // Closed (or asking again): an old "not reached" is never drawn for a moment on the next opening.
      setLoad((l) => (l.kind === 'prices' ? l : { kind: 'off' }));
    };
  }, [active, doctorId, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { load: active ? load : { kind: 'off' }, retry };
}
