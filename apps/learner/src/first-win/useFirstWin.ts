import type { CompletionResponse } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { onboardingError } from '../onboarding/errors';
import { push } from '../push/device';
import { useSession } from '../session/context';
import { recalledCompletion } from './completion';
import { deviceTimeZone } from './reminder';

type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; win: CompletionResponse; name: string | null };
export type Saving = { state: 'idle' } | { state: 'saving' } | { state: 'failed'; message: string } | { state: 'notificationsOff' };

/**
 * The first win (spine step 9): what the doctor did in their first topic, from the server; then their reminder time,
 * saved to the server in their time zone; then, only after that, the notifications question. A device the platform
 * gives a push address is registered; a no shows the notifications-off state and the doctor carries on.
 */
export function useFirstWin(slug: string) {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [saving, setSaving] = useState<Saving>({ state: 'idle' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    const remembered = recalledCompletion(slug);
    // Opened without the reader's answer (a reload): finishing again changes nothing and returns the same count.
    const win = remembered ? Promise.resolve(remembered) : client.learning.completeTopic({ slug }, {});
    Promise.all([win, client.identity.me()])
      .then(([w, me]) => live && setLoad({ state: 'ready', win: w, name: me.displayName }))
      .catch((e: unknown) => live && setLoad({ state: 'failed', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, slug, attempt]);

  /** Saves the reminder, then asks for notifications if the doctor chose them. True: go on to Today. */
  const setReminder = useCallback(
    async (time: string, channels: { push: boolean; whatsapp: boolean }): Promise<boolean> => {
      setSaving({ state: 'saving' });
      try {
        await client.path.putReminder({ time, timezone: deviceTimeZone(), push: channels.push, whatsapp: channels.whatsapp });
      } catch (e) {
        setSaving({ state: 'failed', message: onboardingError(e) });
        return false;
      }
      if (!channels.push) return true;
      const answer = await push.ask();
      if (answer.status !== 'granted') {
        setSaving({ state: 'notificationsOff' });
        return false;
      }
      // A device we cannot register now (no push address yet, or offline) is registered when Rx next asks.
      if (answer.device) await client.messaging.registerPushDevice(answer.device).catch(() => undefined);
      return true;
    },
    [client],
  );

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return { load, saving, setReminder, retry, notificationsSupported: push.supported, openSettings: push.openSettings };
}
