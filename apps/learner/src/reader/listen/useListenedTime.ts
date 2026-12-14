import { useCallback, useEffect, useRef } from 'react';
import { loadListenedMs, saveListenedMs } from '../prefs';

/**
 * The time the voice has played on this note, across visits (R1-162; UX U6; server plan v2 L8: the end card's "minutes
 * listened" is the device's own count, a summary that decides nothing; the meter is the server's). Kept per note on
 * the device as each stretch of playing ends; `reset` starts it again (Listen from the note's top). Returns a reader of
 * the total in ms.
 */
export function useListenedTime(slug: string, playing: boolean) {
  const total = useRef(0);
  const since = useRef<number | null>(null);
  const wasReset = useRef(false);
  useEffect(() => {
    let live = true;
    void loadListenedMs(slug).then((ms) => {
      if (live && !wasReset.current) total.current += ms;
    });
    return () => {
      live = false;
    };
  }, [slug]);
  useEffect(() => {
    if (!playing) return;
    since.current = Date.now();
    return () => {
      if (since.current !== null) total.current += Date.now() - since.current;
      since.current = null;
      void saveListenedMs(slug, total.current);
    };
  }, [playing, slug]);
  const read = useCallback(() => total.current + (since.current === null ? 0 : Date.now() - since.current), []);
  const reset = useCallback(() => {
    total.current = 0;
    wasReset.current = true;
    if (since.current !== null) since.current = Date.now();
    void saveListenedMs(slug, 0);
  }, [slug]);
  return { read, reset };
}
