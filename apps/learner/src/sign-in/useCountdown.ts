import { useCallback, useEffect, useState } from 'react';

/** Seconds left until `deadline`, ticking once a second. Restart with a new number of seconds. */
export function useCountdown(seconds: number): [number, (s: number) => void] {
  const [deadline, setDeadline] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);
  const restart = useCallback((s: number) => setDeadline(Date.now() + s * 1000), []);
  return [left, restart];
}
