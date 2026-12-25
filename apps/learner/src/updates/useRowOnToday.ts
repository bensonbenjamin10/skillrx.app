import type { UpdateFeed } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTabLoad } from '../states/useTabLoad';
import { FEED_KEY } from './keys';

/** The longest Today waits for its updates row once the plan is there. */
const WAIT_MS = 1500;

/**
 * Updates for Today's row. They load beside the plan; a row that comes later than Today could wait never pushes the
 * page down under the doctor's finger: it is there the next time Today is opened. No updates, or none that loaded: no row.
 */
export function useRowOnToday(planReady: boolean): { waiting: boolean; feed: UpdateFeed | null; reload: () => void } {
  const { load, reload } = useTabLoad(FEED_KEY, (c) => c.updates.feed());
  const settled = load.state !== 'loading';
  // Whether the row is in or out of the page: decided once each time Today is opened.
  const [place, setPlace] = useState<'open' | 'in' | 'out'>(load.state === 'ready' ? 'in' : 'open');
  useEffect(() => {
    if (place !== 'open') return;
    if (settled) return setPlace(load.state === 'ready' ? 'in' : 'out');
    if (!planReady) return;
    const t = setTimeout(() => setPlace('out'), WAIT_MS);
    return () => clearTimeout(t);
  }, [place, settled, load.state, planReady]);
  // Leaving Today lets a row that came late take its place while nobody looks.
  useFocusEffect(useCallback(() => () => setPlace((p) => (p === 'out' ? 'in' : p)), []));
  const feed = place === 'in' && load.state === 'ready' && load.data.updates.length > 0 ? load.data : null;
  return { waiting: place === 'open' && !settled, feed, reload };
}
