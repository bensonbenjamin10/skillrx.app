import { SEARCH_QUERY_MIN } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { morePage, pageOf, searchWords, type SearchPage, type SearchPick } from './model';

/** How long Search waits after the last key before it asks (Find's wait). */
const WAIT = 350;

/**
 * Search's state (boards SearchResults*, SearchAskStates): nothing to search yet, looking, the results, nothing found,
 * offline, or a search that could not run. `degraded`: found by the doctor's words only (the meaning leg was skipped).
 */
export type SearchState =
  | { state: 'idle' }
  | { state: 'looking' }
  | { state: 'offline' }
  | { state: 'failed' }
  | { state: 'ready'; key: string; page: SearchPage; degraded: boolean; book: string | null; loadingMore: boolean; moreFailed: boolean };

/** Searches `query` in `scope` a moment after the doctor stops typing; `more()` loads the scope's next page. */
export function useSearch(query: string, scope: SearchPick) {
  const { client } = useSession();
  const online = useOnline();
  const words = searchWords(query);
  const [s, setS] = useState<SearchState>({ state: 'idle' });
  const [attempt, setAttempt] = useState(0);
  // The search the shown results answer: a later page belongs to it alone.
  const asked = useRef('');
  const shownScope = useRef(scope);

  useEffect(() => {
    if (words.length < SEARCH_QUERY_MIN) return setS({ state: 'idle' });
    if (!online) return setS({ state: 'offline' });
    // While she types on, the last results stay (no blank between keys); another chip is another list, so it looks afresh.
    const other = shownScope.current !== scope;
    shownScope.current = scope;
    setS((was) => (was.state === 'ready' && !other ? was : { state: 'looking' }));
    let live = true;
    const key = `${scope}:${words}`;
    const t = setTimeout(() => {
      client.search
        .search({ q: words, scope })
        .then((r) => {
          if (!live) return;
          asked.current = key;
          const page = pageOf(r, scope);
          setS(page.unavailable && !page.rows.length ? { state: 'failed' } : { state: 'ready', key, page, degraded: r.degraded, book: r.book, loadingMore: false, moreFailed: false });
        })
        .catch(() => live && setS({ state: online ? 'failed' : 'offline' }));
    }, WAIT);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [client, words, scope, online, attempt]);

  const more = useCallback(() => {
    const key = `${scope}:${words}`;
    // The list on screen answers older words (she typed on): its cursor is not this search's (review M1).
    if (s.state !== 'ready' || !s.page.next || s.loadingMore || s.key !== key) return;
    const cursor = s.page.next;
    setS({ ...s, loadingMore: true, moreFailed: false });
    client.search
      .search({ q: words, scope, cursor })
      .then((r) => {
        if (asked.current !== key) return;
        setS((was) => (was.state === 'ready' && was.key === key ? { ...was, page: morePage(was.page, pageOf(r, scope)), loadingMore: false } : was));
      })
      .catch(() => asked.current === key && setS((was) => (was.state === 'ready' ? { ...was, loadingMore: false, moreFailed: true } : was)));
  }, [client, s, scope, words]);

  return { search: s, words, more, retry: () => setAttempt((n) => n + 1) };
}
