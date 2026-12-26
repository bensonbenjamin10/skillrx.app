import { ApiCallError } from '@skillrx/api-client';
import type { AccountDeletion } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { network } from '../../network/status';
import { onboardingError } from '../../onboarding/errors';
import { newAttemptId } from '../../reader/model';
import { useSession } from '../../session/context';

type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; deletion: AccountDeletion };

/** Where a tap of "Delete my account" ended. */
export type AskEnd =
  | { kind: 'asked'; dueOn: string }
  | { kind: 'duties' }
  | { kind: 'gone' }
  | { kind: 'failed'; message: string };

export const ASK_FAILED = 'Could not delete your account. Try again.';
export const ASK_OFFLINE = 'You’re offline. Nothing has changed.';

/**
 * What a failed ask means (rule 6 and "For the build"). A lost answer may have been a recorded request, so a plain
 * failure never claims nothing changed; only a device with no network, which sent nothing, says so. "Not signed in"
 * after an ask was sent means the first ask went through (the sessions were revoked by it): the date is the one the
 * screen read. An admin account is refused and the strip shows.
 */
export function askEnd(e: unknown, sent: boolean, wouldBeDueOn: string, online: boolean): AskEnd {
  if (!(e instanceof ApiCallError)) return { kind: 'failed', message: ASK_FAILED };
  if (e.code === 'ACCOUNT_HAS_DUTIES') return { kind: 'duties' };
  if (e.code === 'ACCOUNT_DELETED') return { kind: 'gone' };
  if (e.code === 'UNAUTHENTICATED' && sent) return { kind: 'asked', dueOn: wouldBeDueOn };
  if ((e.code === 'NETWORK' || e.code === 'TIMEOUT') && !online && !sent) return { kind: 'failed', message: ASK_OFFLINE };
  return { kind: 'failed', message: ASK_FAILED };
}

/**
 * The delete screen's read and its ask. One request id per open of the screen, reused on every retry, so an answer
 * that was lost is given again as the first was (the server records one request).
 */
export function useDeleteAccount() {
  const { client, signOut } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [asking, setAsking] = useState(false);
  const requestId = useRef(newAttemptId()).current;
  // An ask has left the device at least once (its answer may have been lost).
  const sent = useRef(false);

  useEffect(() => {
    let live = true;
    client.account
      .deletion()
      .then((deletion) => live && setLoad({ state: 'ready', deletion }))
      .catch((e: unknown) => {
        if (!live) return;
        // Already deleted (a token in its last minutes): nothing to ask; sign out to Welcome.
        if (e instanceof ApiCallError && e.code === 'ACCOUNT_DELETED') void signOut({ accountGone: true }).catch(() => undefined);
        else setLoad({ state: 'failed', message: onboardingError(e) });
      });
    return () => {
      live = false;
    };
  }, [client, attempt, signOut]);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  const ask = useCallback(async (): Promise<AskEnd> => {
    const wouldBeDueOn = load.state === 'ready' ? load.deletion.wouldBeDueOn : '';
    setAsking(true);
    try {
      const online = network.online();
      if (online) sent.current = true;
      const { dueOn } = await client.account.requestDeletion({ requestId });
      return { kind: 'asked', dueOn };
    } catch (e) {
      return askEnd(e, sent.current, wouldBeDueOn, network.online());
    } finally {
      setAsking(false);
    }
  }, [client, load, requestId]);

  return { load, retry, ask, asking };
}
