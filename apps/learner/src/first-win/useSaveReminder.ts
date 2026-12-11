import { useCallback, useState } from 'react';
import { onboardingError } from '../onboarding/errors';
import { push } from '../push/device';
import { useSession } from '../session/context';
import { deviceTimeZone } from './reminder';

export type Saving = { state: 'idle' } | { state: 'saving' } | { state: 'failed'; message: string } | { state: 'notificationsOff' };

/**
 * Saves the doctor's reminder (first win, and Me → Reminder). Push is asked for first, only if they chose it, and is
 * saved as on only when the platform said yes and gave this install a push address; a no saves push off and shows
 * the notifications-off state. The web never asks (no push there): its reminders go by WhatsApp.
 */
export function useSaveReminder() {
  const { client } = useSession();
  const [saving, setSaving] = useState<Saving>({ state: 'idle' });

  /** True: saved, go on. False: stay (a failure to show, or notifications off). */
  const save = useCallback(
    async (time: string, channels: { push: boolean; whatsapp: boolean }): Promise<boolean> => {
      setSaving({ state: 'saving' });
      const answer = channels.push && push.supported ? await push.ask() : null;
      const device = answer?.status === 'granted' ? answer.device : null;
      try {
        await client.path.putReminder({ time, timezone: deviceTimeZone(), push: device !== null, whatsapp: channels.whatsapp });
      } catch (e) {
        setSaving({ state: 'failed', message: onboardingError(e) });
        return false;
      }
      // A device we cannot register now (offline) is registered on the app's next signed-in start.
      if (device) await client.messaging.registerPushDevice(device).catch(() => undefined);
      if (answer && answer.status !== 'granted') {
        setSaving({ state: 'notificationsOff' });
        return false;
      }
      setSaving({ state: 'idle' });
      return true;
    },
    [client],
  );

  /** Turns the reminder off: no time, no channels. True when saved. */
  const turnOff = useCallback(async (): Promise<boolean> => {
    setSaving({ state: 'saving' });
    try {
      await client.path.putReminder({ off: true });
    } catch (e) {
      setSaving({ state: 'failed', message: onboardingError(e) });
      return false;
    }
    setSaving({ state: 'idle' });
    return true;
  }, [client]);

  return { saving, save, turnOff, pushSupported: push.supported, openSettings: push.openSettings };
}
