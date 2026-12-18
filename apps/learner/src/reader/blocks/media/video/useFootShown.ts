import { useCallback, useEffect, useRef, useState } from 'react';
import { FOOT_HIDE_MS } from './videoFoot';

/**
 * Whether our foot shows over the picture (review L6): always while paused; while playing it hides after
 * `FOOT_HIDE_MS` with nothing touched, and `poke` (a tap on the picture, a hover, a focus, any press on the foot) brings
 * it back for as long again. Pokes closer together than a quarter second count once, so a moving mouse is cheap.
 */
export function useFootShown(paused: boolean): { shown: boolean; poke: () => void } {
  const [awake, setAwake] = useState(0);
  const [shown, setShown] = useState(true);
  const last = useRef(0);
  useEffect(() => {
    setShown(true);
    if (paused) return;
    const id = setTimeout(() => setShown(false), FOOT_HIDE_MS);
    return () => clearTimeout(id);
  }, [paused, awake]);
  const poke = useCallback(() => {
    const now = Date.now();
    if (now - last.current < 250) return;
    last.current = now;
    setAwake((n) => n + 1);
  }, []);
  return { shown: paused || shown, poke };
}
