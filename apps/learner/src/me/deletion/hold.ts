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

forgetOnSignOut(() => {
  known = null;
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
