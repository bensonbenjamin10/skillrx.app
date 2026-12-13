import { useEffect, useState } from 'react';

/** The time now, read again a few times a second while `active` (Rx is reading, and its sections tick). */
export function useTicker(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 300);
    return () => clearInterval(id);
  }, [active]);
  return now;
}
