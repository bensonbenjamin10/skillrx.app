import type { DeletionRequest } from '@skillrx/contracts';
import { useCallback, useEffect, useReducer } from 'react';
import { useSession } from '../../session/context';
import { holdFor, holdReadFailed, onHold, readHold } from './hold';

/**
 * The signed-in doctor's open request to delete their account: `hold` is undefined until read in this run of the app,
 * null when there is none. Reads `/v1/me` once when nothing has noted it yet (sign-in and Welcome note it from their own
 * read). `failed`: that read got no answer; `retry` asks again.
 */
export function useHoldRead(): { hold: DeletionRequest | null | undefined; failed: boolean; retry: () => void } {
  const { client, doctor, status } = useSession();
  const [, changed] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onHold(changed), []);
  const doctorId = status === 'signedIn' ? (doctor?.id ?? null) : null;
  const hold = doctorId ? holdFor(doctorId) : undefined;
  const failed = !!doctorId && holdReadFailed(doctorId);
  useEffect(() => {
    if (doctorId && hold === undefined && !failed) readHold(client, doctorId);
  }, [client, doctorId, hold, failed]);
  const retry = useCallback(() => {
    if (doctorId) readHold(client, doctorId);
  }, [client, doctorId]);
  return { hold, failed, retry };
}

export const useHold = (): DeletionRequest | null | undefined => useHoldRead().hold;
