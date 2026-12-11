import type { ReadingPosition, TopicMeter } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { readableIndex, showsMeter } from './model';
import { useReadingMeter } from './useReadingMeter';

/**
 * The meter as the reader uses it: beats while the doctor reads, the pill in the last free minutes, and at the limit
 * the last block to show (the doctor finishes the block they were in; what they already reached stays) and the plans,
 * opened once when the doctor reaches that block or at once if nothing here is open.
 */
export function useMeterInReader(slug: string, initial: TopicMeter | null, saved: ReadingPosition | null, ids: readonly string[], current: string | null) {
  const at = useRef(current);
  at.current = current;
  const { meter, moved } = useReadingMeter(slug, initial, () => at.current);
  const reachedAtLimit = useRef<string | null>(initial?.state === 'limit' ? null : current);
  if (meter?.state !== 'limit') reachedAtLimit.current = current;
  const readable = readableIndex(ids, meter, [saved?.blockId ?? null, reachedAtLimit.current]);
  const [plansOpen, setPlansOpen] = useState(false);
  const shown = useRef(false);
  const here = ids.indexOf(current ?? '');
  useEffect(() => {
    if (readable === null || shown.current) return;
    if (readable < 0 || here >= readable) {
      shown.current = true;
      setPlansOpen(true);
    }
  }, [readable, here]);
  const openPlans = useCallback(() => setPlansOpen(true), []);
  const closePlans = useCallback(() => setPlansOpen(false), []);
  return { meter, moved, pill: showsMeter(meter), readable, plansOpen, openPlans, closePlans };
}
