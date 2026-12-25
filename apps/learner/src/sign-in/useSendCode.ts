import { indianMobileToE164, type CodeChannel } from '@skillrx/contracts';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useSession } from '../session/context';
import { isCode, signInError } from './errors';
import { setPendingSignIn } from './pending';

export const NUMBER_PROBLEM = 'Enter your 10-digit mobile number, like 98765\u00a043210.';

/**
 * Send a sign-in code and open the code screen: the number step of sign-in and the save step of the opening (ADR-0034)
 * send the same way. A double tap, or Enter plus a tap, must not spend two of the three sends.
 */
export function useSendCode(before?: () => void) {
  const { client } = useSession();
  const inflight = useRef(false);
  const [busy, setBusy] = useState<CodeChannel | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async (number: string, channel?: CodeChannel) => {
    if (inflight.current) return;
    const phone = indianMobileToE164(number);
    if (!phone) {
      setError(NUMBER_PROBLEM);
      return;
    }
    inflight.current = true;
    setError(null);
    setBusy(channel ?? 'whatsapp');
    try {
      const r = await client.identity.startSignIn({ phone, channel });
      before?.();
      setPendingSignIn({ phone, channel: r.channel, resendAfterSeconds: r.resendAfterSeconds, alternatives: r.alternatives, delayed: false });
      router.push('/sign-in/code');
    } catch (e) {
      // The send timed out at the provider; the code may still arrive, so the code screen waits for it.
      if (isCode(e, 'CODE_DELAYED')) {
        before?.();
        setPendingSignIn({ phone, channel: channel ?? 'whatsapp', resendAfterSeconds: 0, alternatives: channel === 'sms' ? [] : ['sms'], delayed: true });
        router.push('/sign-in/code');
      } else setError(signInError(e));
    } finally {
      inflight.current = false;
      setBusy(null);
    }
  };
  /** As she leaves the field: a number that is plainly not one says so; an empty field waits for Send. */
  const check = (number: string) => {
    if (number.trim() && !indianMobileToE164(number)) setError(NUMBER_PROBLEM);
  };
  return { send, check, busy, error, setError };
}
