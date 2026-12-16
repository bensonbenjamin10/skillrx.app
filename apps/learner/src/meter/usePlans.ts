import type { PlansResponse } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { network } from '../network/status';
import { useWhenBackOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { loadFailureOf } from '../states/failure';
import { keepLoad, lastLoad } from '../states/lastLoad';

const KEY = 'plans';

export type PlansLoad = { state: 'loading' } | { state: 'failed'; offline: boolean } | { state: 'ready'; data: PlansResponse };

/**
 * The plans as the server configures them, loaded when the sheet opens; Try again (or coming back online) reloads.
 * Opened again this run (or read ahead at the limit, `useWarmPlans`), the sheet starts from the plans it last had, so
 * its first frame is drawn whole and only refreshed (review H1).
 */
export function usePlans(open: boolean) {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const [load, setLoad] = useState<PlansLoad>(() => {
    const last = lastLoad<PlansResponse>(KEY, who);
    return last ? { state: 'ready', data: last } : { state: 'loading' };
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return;
    let live = true;
    setLoad((l) => {
      if (l.state === 'ready') return l;
      const last = lastLoad<PlansResponse>(KEY, who);
      return last ? { state: 'ready', data: last } : { state: 'loading' };
    });
    client.billing
      .plans()
      .then((data) => {
        keepLoad(KEY, who, data);
        if (live) setLoad({ state: 'ready', data });
      })
      .catch((e: unknown) => live && setLoad({ state: 'failed', offline: loadFailureOf(e, network.online()).kind === 'offline' }));
    return () => {
      live = false;
    };
  }, [client, who, open, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  // Offline when the sheet opened: the plans load by themselves once the network is back.
  useWhenBackOnline(retry, open && load.state === 'failed' && load.offline);
  return { load, retry };
}

/** At the limit, the plans are read ahead, so the limit sheet opens on them (review H1). */
export function useWarmPlans(active: boolean): void {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  useEffect(() => {
    if (!active || lastLoad<PlansResponse>(KEY, who)) return;
    client.billing.plans().then((data) => keepLoad(KEY, who, data), () => undefined);
  }, [client, who, active]);
}
