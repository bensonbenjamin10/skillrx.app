import { ApiCallError } from '@skillrx/api-client';
import type { PlansResponse } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../session/context';

export type PlansLoad = { state: 'loading' } | { state: 'failed'; offline: boolean } | { state: 'ready'; data: PlansResponse };

/** The plans as the server configures them, loaded when the sheet opens; Try again reloads. */
export function usePlans(open: boolean) {
  const { client } = useSession();
  const [load, setLoad] = useState<PlansLoad>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return;
    let live = true;
    setLoad((l) => (l.state === 'ready' ? l : { state: 'loading' }));
    client.billing
      .plans()
      .then((data) => live && setLoad({ state: 'ready', data }))
      .catch((e: unknown) => live && setLoad({ state: 'failed', offline: e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT') }));
    return () => {
      live = false;
    };
  }, [client, open, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { load, retry };
}
