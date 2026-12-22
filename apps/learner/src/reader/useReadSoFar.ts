import { useCallback, useEffect, useRef } from 'react';
import { useSession } from '../session/context';
import { loadReadSeconds, saveReadSeconds } from './prefs';

/** How often the time is kept while the note is open: at most this much is lost when the app is closed for good. */
const KEEP_EVERY_MS = 10_000;

/** The seconds this note has been in front of her on this device, this visit's (`seconds`) and the ones before it, until it is finished. */
export function useReadSoFar(slug: string, seconds: () => number, finished: boolean): () => number {
  const id = useSession().doctor?.id ?? 'none';
  const before = useRef(0);
  const soFar = useCallback(() => before.current + seconds(), [seconds]);
  useEffect(() => {
    if (finished) return void saveReadSeconds(id, slug, null);
    let known = false;
    const keep = () => known && void saveReadSeconds(id, slug, soFar());
    void loadReadSeconds(id, slug).then((n) => {
      before.current = n;
      known = true;
    });
    const timer = setInterval(keep, KEEP_EVERY_MS);
    return () => {
      clearInterval(timer);
      keep();
    };
  }, [id, slug, soFar, finished]);
  return soFar;
}
