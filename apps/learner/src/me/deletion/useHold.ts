import type { DeletionRequest } from '@skillrx/contracts';
import { useEffect, useReducer } from 'react';
import { useSession, type SessionValue } from '../../session/context';
import { holdFor, noteHold, onHold } from './hold';

/** One read of `/v1/me` per doctor at a time, however many screens ask. */
let reading: { doctorId: string; done: Promise<void> } | null = null;
function readHold(client: SessionValue['client'], doctorId: string): void {
  if (reading?.doctorId === doctorId) return;
  const done = client.identity
    .me()
    .then((me) => void (me.id === doctorId && noteHold(doctorId, me.deletion)))
    // No answer: nothing is held back (the screens show their own failure); the next screen asks again.
    .catch(() => undefined)
    .finally(() => {
      if (reading?.doctorId === doctorId) reading = null;
    });
  reading = { doctorId, done };
}

/**
 * The signed-in doctor's open request to delete their account: undefined until read in this run of the app, null when
 * there is none. Reads `/v1/me` once when nothing has noted it yet (sign-in and Welcome note it from their own read).
 */
export function useHold(): DeletionRequest | null | undefined {
  const { client, doctor, status } = useSession();
  const [, changed] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onHold(changed), []);
  const doctorId = status === 'signedIn' ? (doctor?.id ?? null) : null;
  const hold = doctorId ? holdFor(doctorId) : undefined;
  useEffect(() => {
    if (doctorId && hold === undefined) readHold(client, doctorId);
  }, [client, doctorId, hold]);
  return hold;
}
