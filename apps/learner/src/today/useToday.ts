import type { PathProfile, Today } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { network } from '../network/status';
import { useWhenBackOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { type LoadFailure, loadFailureOf } from '../states/failure';

export type TodayFailure = LoadFailure;

export interface TodayData {
  /** Null: onboarding is not finished. */
  today: Today | null;
  name: string | null;
  segment: PathProfile['segment'];
  /** The doctor finished onboarding: a null Today then means their goal needs a change (the switch), not onboarding. */
  finished: boolean;
}

export type TodayLoad = { state: 'loading' } | { state: 'failed'; failure: TodayFailure } | { state: 'ready'; data: TodayData };

/**
 * Today as the server planned it, with the doctor's name and stage for the header. Reloads on retry, on refresh, and
 * quietly each time the screen comes back into focus (back from the reader, the reminder, another tab), keeping what
 * it shows until the new plan arrives. Back online after an offline failure, or with a plan loaded before going
 * offline, it loads again by itself (board "States").
 */
export function useToday() {
  const { client } = useSession();
  const [load, setLoad] = useState<TodayLoad>({ state: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    Promise.all([client.path.today(), client.identity.me(), client.path.getProfile()])
      .then(([{ today }, me, { profile }]) => live && setLoad({ state: 'ready', data: { today, name: me.displayName, segment: profile?.segment ?? null, finished: !!profile?.completedAt } }))
      .catch((e: unknown) => live && setLoad((l) => (l.state === 'ready' ? l : { state: 'failed', failure: loadFailureOf(e, network.online()) })))
      .finally(() => live && setRefreshing(false));
    return () => {
      live = false;
    };
  }, [client, attempt]);

  const focused = useRef(false);
  useFocusEffect(
    useCallback(() => {
      // The first focus is the mount, which already loads.
      if (focused.current) setAttempt((n) => n + 1);
      focused.current = true;
    }, []),
  );

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  const refresh = useCallback(() => {
    setRefreshing(true);
    setAttempt((n) => n + 1);
  }, []);
  // Back online: a failed load tries again, and a plan on screen is refreshed quietly.
  useWhenBackOnline(() => (load.state === 'ready' ? setAttempt((n) => n + 1) : retry()), load.state !== 'loading');
  return { load, retry, refresh, refreshing };
}
