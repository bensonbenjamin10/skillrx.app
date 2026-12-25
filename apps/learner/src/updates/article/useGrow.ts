import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useState } from 'react';

const SECS = 1;
const TICK_MS = 33;

/** From 0 to 1 in a second from when it is `on`, soft to land; at once when the doctor asked for less motion. */
export function useGrow(on: boolean): number {
  const still = useReducedMotion();
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!on || still) return;
    const from = performance.now();
    const t = setInterval(() => {
      const v = Math.min(1, (performance.now() - from) / 1000 / SECS);
      setK(1 - (1 - v) ** 3);
      if (v >= 1) clearInterval(t);
    }, TICK_MS);
    return () => clearInterval(t);
  }, [on, still]);
  return still ? 1 : k;
}
