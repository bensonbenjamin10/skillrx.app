import type { DailyMinutes, PlanFinishes, PlanFinishesResponse } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { planChanged } from '../../checkout/planChanged';
import { keepLoad, lastLoad, timesForgotten } from '../../states/lastLoad';

export const FINISHES_KEY = 'plan-finishes';
/** The plans never wait longer than this for her dates: they then open without them. */
const HOLD_MS = 4_000;

/**
 * Her dates for the Plans page, read each time it opens; opened again this run it starts from the last ones. Her dates
 * are a help, never a gate: when they cannot be read, or there are none to show, the page opens as the plain plans.
 */
export function useFinishes(open: boolean): { loading: boolean; dates: PlanFinishes | null; minutes: DailyMinutes | null; choose: (m: DailyMinutes) => void } {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const [got, setGot] = useState<PlanFinishesResponse | null>(() => lastLoad<PlanFinishesResponse>(FINISHES_KEY, who));
  const [picked, choose] = useState<DailyMinutes | null>(null);
  useEffect(() => {
    if (!open) return;
    let live = true;
    const [goals, plans] = [timesForgotten(), planChanged.get()];
    choose(null);
    setGot(lastLoad<PlanFinishesResponse>(FINISHES_KEY, who));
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
        // Not over a goal switched, a sign-out or a plan opened since it was asked.
        if (goals === timesForgotten() && plans === planChanged.get()) keepLoad(FINISHES_KEY, who, data);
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
