import type { SavedListResponse } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { network } from '../../network/status';
import { useWhenBackOnline } from '../../network/useOnline';
import type { SavedListStore } from '../../saved/useSavedList';
import { useSession } from '../../session/context';
import { labelWritesSettled } from './labels/labelWrites';
import { loadFailureOf, type LoadFailure } from '../../states/failure';

/**
 * The doctor's Saved list for Library › Saved (board SavedStates): read when the screen comes into focus, on pull to
 * refresh and when the network returns; a read that fails with a list on screen keeps it (`stale`), with none the
 * failure is the page. It is also the store the save sheet changes (`SavedListStore`), so a change made in the sheet
 * shows at once.
 */
export function useSavedLibrary() {
  const { client } = useSession();
  const [list, setList] = useState<SavedListResponse | null>(null);
  const [failure, setFailure] = useState<LoadFailure | null>(null);
  const [stale, setStale] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const newest = useRef(0);
  const had = useRef(false);

  const read = useCallback(() => {
    const mine = ++newest.current;
    // A label write from Your labels lands first, so coming back never shows the list from before it (review M4).
    return labelWritesSettled().then(() => client.saved.list()).then(
      (l) => {
        if (newest.current === mine) {
          had.current = true;
          setList(l);
          setFailure(null);
          setStale(false);
          setRefreshing(false);
        }
        return l;
      },
      (e: unknown) => {
        if (newest.current === mine) {
          if (had.current) setStale(network.online());
          else setFailure(loadFailureOf(e, network.online()));
          setRefreshing(false);
        }
        throw e;
      },
    );
  }, [client]);
  const quiet = useCallback(() => void read().catch(() => undefined), [read]);

  useFocusEffect(quiet);
  useWhenBackOnline(quiet, true);

  const patch = useCallback(
    (change: (l: SavedListResponse) => SavedListResponse) => {
      setList((l) => (l ? change(l) : l));
      quiet();
    },
    [quiet],
  );
  const retry = useCallback(() => {
    setFailure(null);
    quiet();
  }, [quiet]);
  const refresh = useCallback(() => {
    setRefreshing(true);
    quiet();
  }, [quiet]);
  const store: SavedListStore = useMemo(() => ({ list, read, patch }), [list, read, patch]);
  return { store, list, failure, stale, refreshing, retry, refresh };
}
