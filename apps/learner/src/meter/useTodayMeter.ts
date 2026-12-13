import type { Meter } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { readTodayMeter } from './model';

/**
 * Today's reading meter, read from the server each time Today comes into focus and on `reload` (pull to refresh, after
 * subscribing). Null while it is unknown: not read yet, or the last read failed (never a stale value). `settled`: a
 * read has answered, well or not, so a null meter now means "could not be read" and no longer "not read yet". It is a
 * hint on Today; the reader and the server decide. Only the latest read may set it.
 */
export function useTodayMeter(): { meter: Meter | null; settled: boolean; reload: () => void } {
  const { client } = useSession();
  const [meter, setMeter] = useState<Meter | null>(null);
  const [settled, setSettled] = useState(false);
  const seq = useRef(0);
  const read = useCallback(() => {
    const mine = ++seq.current;
    void readTodayMeter(() => client.billing.meter(), () => seq.current === mine, (m) => {
      setMeter(m);
      setSettled(true);
    });
  }, [client]);
  useFocusEffect(
    useCallback(() => {
      read();
      return () => {
        seq.current++;
      };
    }, [read]),
  );
  return { meter, settled, reload: read };
}
