import { useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { limitDayOf } from './limitView';

/**
 * At the limit, what Today says that the limit screens need (R1-179): the cards due (Recall is free) and the taster
 * (never metered). Read once each time `active` turns on; null while it is out. A failed read counts as no cards and
 * no known taster, so the screens never wait on it.
 */
export function useLimitDay(active: boolean): { due: number; taster: string | null } | null {
  const { client } = useSession();
  const [day, setDay] = useState<{ due: number; taster: string | null } | null>(null);
  useEffect(() => {
    if (!active) return;
    let live = true;
    client.path
      .today()
      .then((r) => live && setDay(limitDayOf(r.today)))
      .catch(() => live && setDay(limitDayOf(null)));
    return () => {
      live = false;
    };
  }, [client, active]);
  return day;
}
