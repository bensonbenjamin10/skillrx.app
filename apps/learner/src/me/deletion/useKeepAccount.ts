import { ApiCallError } from '@skillrx/api-client';
import { router, type Href } from 'expo-router';
import { useRef, useState } from 'react';
import { hrefFor } from '../../onboarding/resume';
import { primeOnboarding } from '../../onboarding/useOnboarding';
import { useSession } from '../../session/context';
import { leaveFlash } from '../../states/flash';
import { noteHold } from './hold';
import { useHoldRead } from './useHold';
import { KEPT_TOAST } from './words';

/** How long Keep waits for the doctor's step before leaving it to Welcome (as sign-in does). */
const PRIME_WAIT_MS = 3000;

export const KEEP_FAILED = 'That did not go through. Nothing is deleted yet.';

/**
 * "Keep my account" and "Sign out" on the hold screen. Keeping clears the hold and goes on to the doctor's own step
 * (Today, with the toast; or setup, for a doctor who never finished it). An account already being deleted signs out
 * to Welcome.
 */
export function useKeepAccount() {
  const { client, doctor, signOut } = useSession();
  const { hold: request, failed: readFailed, retry: retryRead } = useHoldRead();
  const [keeping, setKeeping] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // Once kept, the hold clears before the screen has gone: keep showing what it showed, never a jump to Welcome.
  const last = useRef(request);
  if (request) last.current = request;

  const keep = async () => {
    if (!doctor) return;
    setKeeping(true);
    setProblem(null);
    try {
      await client.account.keepAccount();
    } catch (e) {
      setKeeping(false);
      if (e instanceof ApiCallError && e.code === 'ACCOUNT_DELETED') void signOut({ accountGone: true }).catch(() => undefined);
      else setProblem(KEEP_FAILED);
      return;
    }
    // Where the doctor belongs, read before leaving, so they land there with its data and never pass through Welcome.
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), PRIME_WAIT_MS));
    const step = await Promise.race([primeOnboarding(client, doctor.id).catch(() => null), timeout]);
    const to: Href = step ? hrefFor(step) : '/';
    // The line waits for the first screen she lands on: Today, or the setup step (design pass on PR 103, rule 9).
    leaveFlash(KEPT_TOAST);
    noteHold(doctor.id, null);
    router.replace(to);
  };

  const leave = () => {
    setLeaving(true);
    void signOut({ accountGone: true }).catch(() => setLeaving(false));
  };

  return { request: keeping && request === null ? last.current : request, readFailed, retryRead, keep, keeping, problem, leave, leaving };
}
