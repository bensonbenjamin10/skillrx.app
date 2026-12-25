import { useEffect, useRef, useState } from 'react';

const SECS = 1.2;
const TICK_MS = 50;

/** From 0 to 1 in a little over a second, once `after` seconds of playing have gone by. Off: 1. */
export function useCount(on: boolean, after: number, playing: boolean): number {
  const gone = useRef(0);
  const [k, setK] = useState(on ? 0 : 1);
  useEffect(() => {
    if (!on || !playing) return;
    const t = setInterval(() => {
      gone.current += TICK_MS / 1000;
      const v = Math.min(1, Math.max(0, (gone.current - after) / SECS));
      setK(1 - (1 - v) ** 3);
      if (v >= 1) clearInterval(t);
    }, TICK_MS);
    return () => clearInterval(t);
  }, [on, after, playing]);
  return on ? k : 1;
}
