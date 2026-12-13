import type { Meter } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { meterHolds, readTodayMeter } from './model';

/**
 * Today's reading meter, read from the server each time Today comes into focus and on `reload` (pull to refresh, after
 * subscribing). Null while it is unknown: not read yet, or the last read failed. `settled`: a read has answered, well
 * or not, so a null meter now means "could not be read" and no longer "not read yet". Back on Today the last answer
 * is kept while the new read is out, so nothing blinks; but when free time may have run out since (`meterHolds`),
 * `settled` goes false again until the new read answers, so nothing is offered on an answer that may no longer be
 * true. It is a hint on Today; the reader and the server decide. Only the latest read may set it.
 */
export function useTodayMeter(): { meter: Meter | null; settled: boolean; reload: () => void } {
  const { client } = useSession();
  const [meter, setMeter] = useState<Meter | null>(null);
  const [settled, setSettled] = useState(false);
  const seq = useRef(0);
  /** The last answer and when it came. */
  const last = useRef<{ meter: Meter | null; at: number } | null>(null);
  const read = useCallback(() => {
    const mine = ++seq.current;
    void readTodayMeter(() => client.billing.meter(), () => seq.current === mine, (m) => {
      last.current = { meter: m, at: Date.now() };
      setMeter(m);
      setSettled(true);
    });
  }, [client]);
  useFocusEffect(
    useCallback(() => {
      const now = Date.now();
      if (last.current && !meterHolds(last.current.meter, now - last.current.at, now)) setSettled(false);
      read();
      return () => {
        seq.current++;
      };
    }, [read]),
  );
  return { meter, settled, reload: read };
}
