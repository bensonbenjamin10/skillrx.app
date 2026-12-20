import { useRef } from 'react';
import { useAppChrome } from '../../today/useAppChrome';
import { useLibraryLimit } from './useLibraryLimit';

/**
 * A Library page's chrome with the daily limit (R1-179): `useAppChrome` for the Library tab, and `useLibraryLimit` with
 * the limit sheet it opens. A plan bought here reads the meter again, and the page's rows (`reloadRows`), so their
 * `metered` (R1-186) says again. Shared by the Library's Home, a part and Saved (review LOW-4).
 */
export function useLimitChrome(name: string | null, onSwitched: () => void, reloadRows: () => void) {
  const reloadLimit = useRef<() => void>(() => undefined);
  const rows = useRef(reloadRows);
  rows.current = reloadRows;
  const chrome = useAppChrome('library', name, onSwitched, () => {
    reloadLimit.current();
    rows.current();
  });
  const limit = useLibraryLimit(chrome.openLimit);
  reloadLimit.current = limit.reload;
  return { ...chrome, limit };
}
