import type { PlansResponse } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { network } from '../network/status';
import { useWhenBackOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { loadFailureOf } from '../states/failure';

export type PlansLoad = { state: 'loading' } | { state: 'failed'; offline: boolean } | { state: 'ready'; data: PlansResponse };

/** The plans as the server configures them, loaded when the sheet opens; Try again (or coming back online) reloads. */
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
      .catch((e: unknown) => live && setLoad({ state: 'failed', offline: loadFailureOf(e, network.online()).kind === 'offline' }));
    return () => {
      live = false;
    };
  }, [client, open, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  // Offline when the sheet opened: the plans load by themselves once the network is back.
  useWhenBackOnline(retry, open && load.state === 'failed' && load.offline);
  return { load, retry };
}
