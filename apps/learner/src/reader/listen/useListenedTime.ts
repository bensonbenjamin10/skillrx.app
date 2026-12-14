import { useCallback, useEffect, useRef } from 'react';

/**
 * The time the voice has played in this visit (R1-162; server plan v2 L8: the end card's "minutes listened" is the
 * device's own count, a summary that decides nothing; the meter is the server's). Returns a reader of the total in ms.
 */
export function useListenedTime(playing: boolean) {
  const total = useRef(0);
  const since = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    since.current = Date.now();
    return () => {
      if (since.current !== null) total.current += Date.now() - since.current;
      since.current = null;
    };
  }, [playing]);
  return useCallback(() => total.current + (since.current === null ? 0 : Date.now() - since.current), []);
}
