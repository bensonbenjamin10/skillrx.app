import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/** A sitting longer than this is not reading time (the server refuses more, too). */
const MAX_SECONDS = 4 * 60 * 60;

/**
 * How long the note has been open in front of the doctor in this sitting: time while the app (or the browser tab) is
 * in the foreground. Only used to make the planner's estimates personal; it decides nothing.
 */
export function useReadingClock(): () => number {
  const total = useRef(0);
  const since = useRef<number | null>(AppState.currentState === 'active' ? Date.now() : null);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && since.current === null) since.current = Date.now();
      if (s !== 'active' && since.current !== null) {
        total.current += Date.now() - since.current;
        since.current = null;
      }
    });
    return () => sub.remove();
  }, []);
  return useCallback(() => {
    const ms = total.current + (since.current !== null ? Date.now() - since.current : 0);
    return Math.min(MAX_SECONDS, Math.round(ms / 1000));
  }, []);
}
