import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { prefetchRecall } from './sync';

/** How long Start waits for the session before the recall screen opens with its own loading shapes. */
const WAIT_MS = 2500;

/**
 * Start with recall (Today, the limit sheet): the button says "Starting…" while today's session loads, then the recall
 * screen opens with its first card already there (canon 05 item 6). A slow or failed load still opens the screen
 * after a moment, which shows its own shapes, offline state or error with Try again.
 */
export function useStartRecall() {
  const { client, doctor } = useSession();
  const [starting, setStarting] = useState(false);
  const busy = useRef(false);
  const start = useCallback(async () => {
    if (busy.current || !doctor) return;
    busy.current = true;
    setStarting(true);
    const loaded = prefetchRecall(client, doctor.id).catch(() => undefined);
    await Promise.race([loaded, new Promise((r) => setTimeout(r, WAIT_MS))]);
    router.push('/recall');
    busy.current = false;
    setStarting(false);
  }, [client, doctor]);
  return { starting, start };
}
