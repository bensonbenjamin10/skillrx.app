import { useEffect, useRef } from 'react';
import type { useSearchRx } from '../reader/rx/search';
import { arrival } from './arrival';
import type { Handed } from './handoff';
import type { SearchState } from './useSearch';
import { rxWords } from './model';

/**
 * Find's "Ask Rx about …" opened Search: Rx is asked once, as that tap would, when `arrival` says so; otherwise the tap
 * is let go. Called after `useSearchRx` in the same component, so its effect that starts a new search's thread has
 * already run when this one asks (the ask's turn is kept, not reset).
 */
export function useAskOnArrival(rx: ReturnType<typeof useSearchRx>, handed: Handed, typed: string, search: SearchState): void {
  const done = useRef(!handed.ask);
  useEffect(() => {
    if (done.current) return;
    const next = arrival({
      asked: handed.words.trim(),
      typed,
      search: search.state,
      answered: search.state === 'ready' ? rxWords(search, '') : '',
      rows: search.state === 'ready' ? search.page.rows.length : 0,
      row: rx.row,
      rxQuery: rx.thread.query,
    });
    if (next === 'wait') return;
    done.current = true;
    if (next === 'ask') rx.start();
  }, [rx, handed, typed, search]);
}
