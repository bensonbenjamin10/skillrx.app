import type { SkillRxClient } from '@skillrx/api-client';
import type { DeletionRequest } from '@skillrx/contracts';
import { forgetOnSignOut } from '../../session/signedOut';

/**
 * Whether the signed-in doctor has an open request to delete their account (`me.deletion`), as last read from the
 * server. While it stands the app shows only "Keep your account?" (rule 8): every signed-in route leads there. Kept
 * in memory per doctor; whoever reads `/v1/me` notes it here (sign-in, Welcome's resume, the gate itself).
 */
type Known = { doctorId: string; request: DeletionRequest | null };
let known: Known | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

/** The one read of `/v1/me` in flight, and the doctor whose last read failed (the gate then lets screens through). */
let reading: { doctorId: string } | null = null;
let failedFor: string | null = null;

forgetOnSignOut(() => {
  known = null;
  reading = null;
  failedFor = null;
  tell();
});

/** Notes what `/v1/me` said about this doctor's request. */
export function noteHold(doctorId: string, request: DeletionRequest | null): void {
  if (known?.doctorId === doctorId && known.request === request) return;
  known = { doctorId, request };
  tell();
}

/** This doctor's open request: undefined while not read yet in this run of the app, null when there is none. */
export function holdFor(doctorId: string): DeletionRequest | null | undefined {
  return known?.doctorId === doctorId ? known.request : undefined;
}

/** Whether the last read for this doctor got no answer (no hold is known; screens are not held back). */
export const holdReadFailed = (doctorId: string): boolean => failedFor === doctorId;

/** Reads `/v1/me` once per doctor at a time, however many screens ask. A read that ends after a sign-out notes nothing. */
export function readHold(client: SkillRxClient, doctorId: string): void {
  if (reading?.doctorId === doctorId) return;
  const mine = { doctorId };
  reading = mine;
  if (failedFor === doctorId) failedFor = null;
  client.identity
    .me()
    .then((me) => {
      if (reading === mine && me.id === doctorId) noteHold(doctorId, me.deletion);
    })
    .catch(() => {
      if (reading !== mine) return;
      failedFor = doctorId;
      tell();
    })
    .finally(() => {
      if (reading === mine) reading = null;
    });
  tell();
}

export function onHold(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/**
 * What the signed-out screen shows, carried from the answer to the ask (the session is gone by then). In memory only,
 * like the sign-in number: a reload of that screen has nothing to show and goes to Welcome.
 */
export interface SetToDelete {
  dueOn: string;
  /** The amber strip for a store plan that still renews, or null. */
  planStrip: string | null;
  /** Which store page "Manage subscription" opens; null for a store not known. */
  store: 'app_store' | 'play_store' | null;
}
let setToDelete: SetToDelete | null = null;
export const leaveSetToDelete = (s: SetToDelete): void => {
  setToDelete = s;
};
export const setToDeleteNow = (): SetToDelete | null => setToDelete;
