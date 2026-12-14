import { useEffect, useRef, useState } from 'react';
import type { useSearchRx } from '../reader/rx/search';
import { takeAsk } from './handoff';

/**
 * Find's "Ask Rx about …" opened Search: once the search has answered and Rx's row is ready to be tapped, Rx is asked,
 * once, as that tap would. A spent day shows Search's own line instead (nothing is asked); so does a failed search.
 */
export function useAskOnArrival(rx: ReturnType<typeof useSearchRx>, words: string): void {
  const [wanted] = useState(takeAsk);
  const done = useRef(!wanted);
  useEffect(() => {
    if (done.current || !words) return;
    if (rx.row === 'ask') {
      done.current = true;
      rx.start();
    } else if (rx.row !== 'none') done.current = true;
  }, [rx, rx.row, words]);
}
