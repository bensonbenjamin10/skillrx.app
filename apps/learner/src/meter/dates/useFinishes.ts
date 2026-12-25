import type { DailyMinutes, PlanFinishes, PlanFinishesResponse } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { keepLoad, lastLoad } from '../../states/lastLoad';

const KEY = 'plan-finishes';
/** The plans never wait longer than this for her dates: they then open without them. */
const HOLD_MS = 4_000;

/**
 * Her dates for the Plans page, read each time it opens; opened again this run it starts from the last ones. Her dates
 * are a help, never a gate: when they cannot be read, or there are none to show, the page opens as the plain plans.
 */
export function useFinishes(open: boolean): { loading: boolean; dates: PlanFinishes | null; minutes: DailyMinutes | null; choose: (m: DailyMinutes) => void } {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const [got, setGot] = useState<PlanFinishesResponse | null>(() => lastLoad<PlanFinishesResponse>(KEY, who));
  const [picked, choose] = useState<DailyMinutes | null>(null);
  useEffect(() => {
    if (!open) return;
    let live = true;
    choose(null);
    setGot(lastLoad<PlanFinishesResponse>(KEY, who));
    // Past the hold, or refused: the plain plans, unless her last dates are already there. A late answer is kept for
    // the next opening and never redraws the page under her finger.
    const plain = () => {
      if (live) setGot((g) => g ?? { finishes: null });
      live = false;
    };
    const cap = setTimeout(plain, HOLD_MS);
    client.path
      .planFinishes()
      .then((data) => {
        keepLoad(KEY, who, data);
        if (live) setGot(data);
      }, plain)
      .finally(() => clearTimeout(cap));
    return () => {
      live = false;
      clearTimeout(cap);
    };
  }, [client, who, open]);
  const dates = got?.finishes ?? null;
  return { loading: open && got === null, dates, minutes: dates ? (dates.withPlan.find((m) => m.minutes === picked)?.minutes ?? dates.suggested) : null, choose };
}
