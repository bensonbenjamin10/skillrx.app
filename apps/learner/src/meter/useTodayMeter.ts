import type { Meter } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSession } from '../session/context';

/**
 * Today's reading meter, read from the server each time Today comes into focus (and on `reload`, after subscribing).
 * Null while it cannot be read: it is a hint on Today; the reader and the server decide.
 */
export function useTodayMeter(): { meter: Meter | null; reload: () => void } {
  const { client } = useSession();
  const [meter, setMeter] = useState<Meter | null>(null);
  const reload = useCallback(() => {
    client.billing
      .meter()
      .then((r) => setMeter(r.meter))
      .catch(() => undefined);
  }, [client]);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      client.billing
        .meter()
        .then((r) => live && setMeter(r.meter))
        .catch(() => undefined);
      return () => {
        live = false;
      };
    }, [client]),
  );
  return { meter, reload };
}
