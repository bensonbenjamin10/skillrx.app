import type { Entitlement, TopicMeter } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSubscribe } from '../checkout/useSubscribe';
import { useSession } from '../session/context';
import { keepMeter } from './lastMeter';
import { useLimitDay } from './useLimitDay';
import { readableIndex, showsMeter } from './model';
import { useReadingMeter } from './useReadingMeter';

/**
 * The meter as the reader uses it: beats while the doctor reads, the pill in the last free minutes, and at the limit
 * the last block to show (the later of where free time ran out and the furthest block the server holds as reached,
 * the server's own rule) and the plans, opened once when the doctor reaches that block or at once if nothing here is
 * open. Crossing into the limit, the place on the reading line is saved first (`saveHere`). A refusal from the server
 * (402 METER_LIMIT on a save or an answer) is the limit too: `reachedLimit` reads the meter again and opens the plans.
 * Subscribing from the plans (R1-09) closes them, reads the meter again (now unlimited, so the whole note opens without
 * a restart) and keeps the plan for the Subscribed banner (`subscribed`, cleared by `seenSubscribed`). `listening`
 * tells it Listen is playing a block (listen beats, R1-162). While Listen is on or its limit card stands (`quiet`), the
 * plans never open by themselves: a limit, or a refusal, goes to Listen, which ends on its limit card (UX U2, L7).
 */
export function useMeterInReader(slug: string, initial: TopicMeter | null, ids: readonly string[], current: string | null, furthest: string | null, saveHere: () => Promise<void>) {
  const at = useRef(current);
  at.current = current;
  const { meter, moved, refresh, listening } = useReadingMeter(slug, initial, () => at.current, saveHere);
  // Set while Listen is on or its limit card stands: a limit reached then is Listen's to show, never the plans (U2).
  const quietTo = useRef<(() => void) | null>(null);
  const quiet = useCallback((to: (() => void) | null) => {
    quietTo.current = to;
  }, []);
  // The meter the reader last had is the Library's and Today's first frame when she goes back (review H2).
  const who = useSession().doctor?.id;
  useEffect(() => {
    if (meter) keepMeter(who, meter);
  }, [meter, who]);
  const readable = readableIndex(ids, meter, [furthest]);
  const [plansOpen, setPlansOpen] = useState(false);
  // At the limit (or a refusal that opens the plans), Today's cards due, read once as it starts and given to the sheet
  // and the stop, so neither grows (H1); the plans wait for it (`day` null), at most `LIMIT_HOLD_MS`.
  const day = useLimitDay(meter?.state === 'limit' || plansOpen);
  const shown = useRef(false);
  const here = ids.indexOf(current ?? '');
  useEffect(() => {
    if (readable === null) shown.current = false; // a new reading day: the next limit opens the plans again
    if (readable === null || shown.current) return;
    if (quietTo.current) return; // Listen plays to its stop and ends on its own card
    if (readable < 0 || here >= readable) {
      shown.current = true;
      setPlansOpen(true);
    }
  }, [readable, here]);
  const [subscribed, setSubscribed] = useState<Entitlement | null>(null);
  const subscribe = useSubscribe(
    useCallback(
      (e: Entitlement) => {
        setPlansOpen(false);
        setSubscribed(e);
        void refresh();
      },
      [refresh],
    ),
  );
  const seenSubscribed = useCallback(() => setSubscribed(null), []);
  const openPlans = useCallback(() => setPlansOpen(true), []);
  const closePlans = useCallback(() => setPlansOpen(false), []);
  // Several refusals at once (a batch of waiting answers synced at the limit, a save beside them) read the meter once.
  const reading = useRef(false);
  const reachedLimit = useCallback(() => {
    if (quietTo.current) quietTo.current();
    else {
      shown.current = true;
      setPlansOpen(true);
    }
    if (reading.current) return;
    reading.current = true;
    void refresh().finally(() => {
      reading.current = false;
    });
  }, [refresh]);
  return { meter, day, moved, listening, quiet, furthest, pill: showsMeter(meter), limit: meter?.state === 'limit', readable, plansOpen, openPlans, closePlans, reachedLimit, subscribe, subscribed, seenSubscribed };
}
