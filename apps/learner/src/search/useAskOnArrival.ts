import { useCallback, useEffect, useRef, useState } from 'react';
import type { useSearchRx } from '../reader/rx/search';
import { arrival } from './arrival';
import type { Handed } from './handoff';
import type { SearchState } from './useSearch';
import { rxWords } from './model';

/**
 * Find's "Ask Rx about …" opened Search: Rx is asked once, as that tap would, when `arrival` says so; otherwise the tap
 * is let go. Called after `useSearchRx` in the same component, so its effect that starts a new search's thread has
 * already run when this one asks (the ask's turn is kept, not reset). Returns the words Rx was asked about on arrival
 * (`asked`, null until then, or never) and `spend`: Search's slot speaks and takes the keyboard once for that ask, as if
 * she had tapped it, then spends it, so the same words searched again later, or the slot drawn again, say nothing.
 */
export function useAskOnArrival(rx: ReturnType<typeof useSearchRx>, handed: Handed, typed: string, search: SearchState): { asked: string | null; spend: () => void } {
  const done = useRef(!handed.ask);
  const [asked, setAsked] = useState<string | null>(null);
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
    if (next !== 'ask') return;
    rx.start();
    setAsked(rx.thread.query);
  }, [rx, handed, typed, search]);
  const spend = useCallback(() => setAsked(null), []);
  return { asked, spend };
}
