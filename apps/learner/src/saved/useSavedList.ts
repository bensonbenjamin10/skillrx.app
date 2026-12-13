import type { SavedListResponse } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '../session/context';

/** The doctor's saved items and labels, as last read (null: not yet), and what keeps them current. */
export interface SavedListStore {
  list: SavedListResponse | null;
  /** Reads the list again. Only the newest read's answer is kept on screen; every caller gets its own answer. */
  read: () => Promise<SavedListResponse>;
  /** A change the server has just taken (a save, a removal, a label made): shown at once, then the list is read again. */
  patch: (change: (list: SavedListResponse) => SavedListResponse) => void;
}

/**
 * The doctor's Saved list for a screen that saves (rule 15 of the pill's Save and Highlight spec): read when the
 * screen opens and after each change, so the reader knows a section is saved already. The server's list is the truth;
 * a read that fails leaves what was known (a reader that never learns it shows "Save section", and the save sheet
 * reads again when it opens).
 */
export function useSavedList(): SavedListStore {
  const { client } = useSession();
  const [list, setList] = useState<SavedListResponse | null>(null);
  const newest = useRef(0);
  const read = useCallback(() => {
    const mine = ++newest.current;
    return client.saved.list().then((l) => {
      if (newest.current === mine) setList(l);
      return l;
    });
  }, [client]);
  useEffect(() => {
    read().catch(() => undefined);
  }, [read]);
  const patch = useCallback(
    (change: (list: SavedListResponse) => SavedListResponse) => {
      setList((l) => (l ? change(l) : l));
      read().catch(() => undefined);
    },
    [read],
  );
  return useMemo(() => ({ list, read, patch }), [list, read, patch]);
}
