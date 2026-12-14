import type { AdMeasurement } from '@skillrx/contracts';
import { useSyncExternalStore } from 'react';

/**
 * The account's ad measurement choice as last read or saved (spec rule 12: Me's row shows it), per doctor, in memory.
 * Undefined until read; null when the server keeps no choice yet (one deploy behind: Me shows no row).
 */
let kept: { doctorId: string; value: AdMeasurement | null } | null = null;
const listeners = new Set<() => void>();

export function keepAdMeasurement(doctorId: string, value: AdMeasurement | null): void {
  kept = { doctorId, value };
  for (const tell of listeners) tell();
}

export function lastAdMeasurement(doctorId: string | null): AdMeasurement | null | undefined {
  return kept && kept.doctorId === doctorId ? kept.value : undefined;
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};
const snapshot = () => kept;
export function useLastAdMeasurement(doctorId: string | null): AdMeasurement | null | undefined {
  const k = useSyncExternalStore(subscribe, snapshot, snapshot);
  return k && k.doctorId === doctorId ? k.value : undefined;
}
