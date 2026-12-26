import type { SignOutWhy } from '../../../session/signedOut';

/**
 * Whose ink stays on the device when the doctor changes (review M2; the app build's call, recorded in LEDGER R1-168,
 * Benson can change it):
 * - she signs out herself: what waits is sent first (`inkSaver.ts`); what could not be sent stays, and is sent when she
 *   signs in again (R1-330: it used to be deleted without a word);
 * - her account is deleted or set to be: all of it is deleted;
 * - the server ends her session (it expired while she was offline, a refresh reused): it stays, and is sent when she
 *   signs in again;
 * - she signs in again: hers stays; another doctor signing in on this device deletes every other doctor's.
 * `stop`: the running line stops (in every case but her own sign-in), so a send that answers late writes nothing for
 * the next doctor.
 */
export function whoseInk(why: SignOutWhy, running: string | null): { stop: boolean; forget: 'all' | 'others' | null } {
  if (why.kind === 'asked') return { stop: true, forget: why.accountGone ? 'all' : null };
  if (why.kind === 'ended') return { stop: true, forget: null };
  return { stop: running !== why.doctorId, forget: 'others' };
}
