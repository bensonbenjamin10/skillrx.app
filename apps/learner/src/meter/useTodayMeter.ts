import type { Meter } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { heldMeter, keepMeter } from './lastMeter';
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
  const { client, doctor } = useSession();
  const who = doctor?.id;
  // The first frame starts from the last meter any screen read, while it still holds (shared, review H2).
  const [meter, setMeter] = useState<Meter | null>(() => heldMeter(who));
  const [settled, setSettled] = useState(() => meter !== null);
  const seq = useRef(0);
  /** The last answer and when it came. */
  const last = useRef<{ meter: Meter | null; at: number } | null>(null);
  const read = useCallback(() => {
    const mine = ++seq.current;
    void readTodayMeter(() => client.billing.meter(), () => seq.current === mine, (m) => {
      last.current = { meter: m, at: Date.now() };
      if (m) keepMeter(who, m);
      setMeter(m);
      setSettled(true);
    });
  }, [client, who]);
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
