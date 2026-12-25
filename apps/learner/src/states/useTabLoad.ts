import type { SkillRxClient } from '@skillrx/api-client';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { network } from '../network/status';
import { useWhenBackOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { type LoadFailure, loadFailureOf } from './failure';
import { forgetLoad, landLoad, lastLoad } from './lastLoad';

/** `stale`: the last reload failed with this page on screen, so it is the one from before. */
export type TabLoad<T> = { state: 'loading' } | { state: 'failed'; failure: LoadFailure } | { state: 'ready'; data: T; stale?: boolean };

/**
 * What a tab's page loads from the server (Today, Library). Loads again on retry,
 * on pull to refresh, each time the screen comes back into focus (back from a note or another tab: things have moved)
 * and when the network returns, keeping what it shows until the new answer arrives. Opened again in this run of the
 * app, it starts from what it last showed under `key` (`lastLoad`), not the loading shapes. A reload that fails with a
 * page on screen keeps the page and marks it `stale` (offline has its own strip, so only a failure with a network
 * marks it); with none on screen, the failure is the page. One the server says is no longer there (a withdrawn update)
 * is taken off the screen and forgotten at once: the old copy may be the very thing that was wrong. A new `key` (the Library's other subject) is its own page.
 * `onData` keeps what else the page needs from an answer (the Library's `metered`), before it draws, and only from a
 * load that is still wanted (`landLoad`).
 */
export function useTabLoad<T>(key: string, read: (client: SkillRxClient) => Promise<T>, onData?: (data: T, who: string | null | undefined) => void) {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const [load, setLoad] = useState<TabLoad<T>>(() => {
    const last = lastLoad<T>(key, who);
    return last ? { state: 'ready', data: last } : { state: 'loading' };
  });
  const [refreshing, setRefreshing] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The reader is a new function each render; the load runs when the page, the doctor or the attempt changes.
  const reader = useRef(read);
  reader.current = read;
  const landed = useRef(onData);
  landed.current = onData;
  const shown = useRef(key);

  useEffect(() => {
    let live = true;
    if (shown.current !== key) {
      shown.current = key;
      const last = lastLoad<T>(key, who);
      setLoad(last ? { state: 'ready', data: last } : { state: 'loading' });
    }
    reader
      .current(client)
      .then((data) => {
        if (landLoad(live, key, who, data, landed.current)) setLoad({ state: 'ready', data });
      })
      .catch((e: unknown) => {
        if (!live) return;
        const failure = loadFailureOf(e, network.online());
        const gone = failure.kind === 'notFound';
        if (gone) forgetLoad(key);
        setLoad((l) => (l.state === 'ready' && !gone ? { ...l, stale: network.online() } : { state: 'failed', failure }));
      })
      .finally(() => live && setRefreshing(false));
    return () => {
      live = false;
    };
  }, [client, key, who, attempt]);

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
  // Quietly, with the page kept on screen and no pull spinner (after a plan is bought: the Library's rows say again
  // which notes are metered, R1-186).
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  // Back online: a failed load tries again, and a page on screen is refreshed quietly.
  useWhenBackOnline(() => (load.state === 'ready' ? setAttempt((n) => n + 1) : retry()), load.state !== 'loading');
  // The first frame of a new `key` is drawn before the effect above runs: it never shows the last key's page.
  const last = shown.current === key ? null : lastLoad<T>(key, who);
  const now: TabLoad<T> = shown.current === key ? load : last ? { state: 'ready', data: last } : { state: 'loading' };
  return { load: now, retry, refresh, reload, refreshing, stale: now.state === 'ready' && !!now.stale };
}
