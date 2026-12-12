import type { Library } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { network } from '../network/status';
import { useWhenBackOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { type LoadFailure, loadFailureOf } from '../states/failure';
import { keepLoad, lastLoad } from '../states/lastLoad';

export interface LibraryData {
  /** Null: onboarding is not finished. */
  library: Library | null;
  name: string | null;
}

/** `stale`: the last reload failed with this list on screen, so it is the one from before. */
export type LibraryLoad = { state: 'loading' } | { state: 'failed'; failure: LoadFailure } | { state: 'ready'; data: LibraryData; stale?: boolean };

/**
 * The Library as the server lists it: the doctor's own subject, or `subject` when they opened another one meanwhile.
 * Loads again on retry, on pull to refresh, each time the screen comes back into focus (back from a note: its state
 * has moved) and when the network returns, keeping what it shows until the new list arrives. Opened again in this run
 * of the app, it starts from what it last showed. `stale`: the last reload failed with a list on screen, so the list
 * is the one from before and the screen says so until a reload succeeds.
 */
export function useLibrary(subject: string | null) {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const key = `library:${subject ?? ''}`;
  const [load, setLoad] = useState<LibraryLoad>(() => {
    const last = lastLoad<LibraryData>(key, who);
    return last ? { state: 'ready', data: last } : { state: 'loading' };
  });
  const [refreshing, setRefreshing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const shown = useRef(key);

  useEffect(() => {
    let live = true;
    // Another subject: its own list, from what was last shown of it or from the loading shapes.
    if (shown.current !== key) {
      shown.current = key;
      const last = lastLoad<LibraryData>(key, who);
      setLoad(last ? { state: 'ready', data: last } : { state: 'loading' });
    }
    Promise.all([subject ? client.path.subjectLibrary({ subject }) : client.path.library(), client.identity.me()])
      .then(([{ library }, me]) => {
        if (!live) return;
        const data = { library, name: me.displayName };
        keepLoad(key, who, data);
        setLoad({ state: 'ready', data });
      })
      // A list on screen stays, marked as the last one (offline has its own strip, so only a failure with a network
      // marks it); with none, the failure is the screen.
      .catch((e: unknown) => live && setLoad((l) => (l.state === 'ready' ? { ...l, stale: network.online() } : { state: 'failed', failure: loadFailureOf(e, network.online()) })))
      .finally(() => live && setRefreshing(false));
    return () => {
      live = false;
    };
  }, [client, subject, key, who, attempt]);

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
  useWhenBackOnline(() => (load.state === 'ready' ? setAttempt((n) => n + 1) : retry()), load.state !== 'loading');
  return { load, retry, refresh, refreshing, stale: load.state === 'ready' && !!load.stale };
}
