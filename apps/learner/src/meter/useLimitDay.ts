import { useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { keepDay } from './lastMeter';
import { LIMIT_HOLD_MS, limitDayOf, type LimitDay } from './limitView';

/**
 * The reader at the limit: what Today says that the limit sheet and the stop need (R1-179): the cards due (Recall is
 * free) and the taster (never metered). Read once each time `active` turns on (the limit starts), so both are given the
 * count before they draw (review H1); null while it is out. A failed read, or one still out after `LIMIT_HOLD_MS`,
 * counts as no cards and no known taster, so the screens never wait long on it.
 */
export function useLimitDay(active: boolean): LimitDay | null {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const [day, setDay] = useState<LimitDay | null>(null);
  useEffect(() => {
    if (!active) return;
    let live = true;
    setDay(null);
    const cap = setTimeout(() => live && setDay((d) => d ?? limitDayOf(null)), LIMIT_HOLD_MS);
    client.path
      .today()
      .then((r) => {
        const read = limitDayOf(r.today);
        keepDay(who, read);
        // Once drawn (the cap passed), a late answer waits for the next limit: nothing drawn changes under her.
        if (live) setDay((d) => d ?? read);
      })
      .catch(() => live && setDay((d) => d ?? limitDayOf(null)));
    return () => {
      live = false;
      clearTimeout(cap);
    };
  }, [client, who, active]);
  return day;
}
