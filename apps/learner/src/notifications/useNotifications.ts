import type { NotificationSettings, PutNotificationsBody } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { deviceTimeZone } from '../first-win/reminder';
import { onboardingError } from '../onboarding/errors';
import { push } from '../push/device';
import { useSession } from '../session/context';
import { type Form, reminderBody } from './save';
import { pausedTitle } from './words';

export type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; settings: NotificationSettings };
export type Busy = 'save' | 'pause' | 'resume' | null;

/**
 * Me → Notifications (R1-212): reads the doctor's settings and the system's notification permission, saves the form in
 * one call, and pauses or resumes at once. Push is asked for only when she saves with app notifications on (as the
 * first win does), and saved on only when the platform said yes; a no saves it off and shows the notifications-off panel.
 * One call at a time: a second tap while one runs is dropped.
 */
export function useNotifications() {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<{ at: 'save' | 'pause'; message: string } | null>(null);
  const [pushDenied, setPushDenied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pausing, setPausing] = useState<'day' | 'week' | null>(null);
  const running = useRef(false);

  useEffect(() => {
    let live = true;
    Promise.all([client.engagement.notifications(), push.permission()])
      .then(([settings, permission]) => {
        if (!live) return;
        setPushDenied(permission === 'denied');
        setLoad({ state: 'ready', settings });
      })
      .catch((e: unknown) => live && setLoad({ state: 'failed', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, attempt]);

  // Back from Settings: read the permission again, so allowing notifications there unlocks the row at once.
  useEffect(() => {
    if (!push.supported) return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void push.permission().then((p) => setPushDenied(p === 'denied'));
    });
    return () => sub.remove();
  }, []);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  /** Runs one call at a time, keeping the answer as the screen's settings. Null when another call was running. */
  const run = useCallback(async <T,>(kind: Exclude<Busy, null>, call: () => Promise<T>): Promise<T | null> => {
    if (running.current) return null;
    running.current = true;
    setBusy(kind);
    setError(null);
    try {
      return await call();
    } catch (e) {
      setError({ at: kind === 'save' ? 'save' : 'pause', message: onboardingError(e) });
      return null;
    } finally {
      running.current = false;
      setBusy(null);
    }
  }, []);

  /** Saves the form. True: saved, leave. False: stay (a failure to show, or notifications turned out to be off). */
  const save = useCallback(
    async (form: Form, saved: NotificationSettings): Promise<boolean> => {
      const done = await run('save', async () => {
        const answer = form.on && form.pushOn && push.supported && !pushDenied ? await push.ask() : null;
        const device = answer?.status === 'granted' ? answer.device : null;
        const reminder: PutNotificationsBody['reminder'] = reminderBody(form, saved, { supported: push.supported, granted: answer?.status === 'granted', device: device !== null }, deviceTimeZone());
        const settings = await client.engagement.saveNotifications({ ...(reminder ? { reminder } : {}), comeback: form.comeback, wins: form.wins });
        setLoad({ state: 'ready', settings });
        // A device we cannot register now (offline) is registered on the app's next signed-in start.
        if (device) await client.messaging.registerPushDevice(device).catch(() => undefined);
        return { refused: !!answer && answer.status !== 'granted' };
      });
      if (!done) return false;
      if (done.refused) {
        setPushDenied(true);
        setToast('Saved. Notifications are off on this phone.');
        return false;
      }
      return true;
    },
    [client, pushDenied, run],
  );

  const pause = useCallback(
    (span: 'day' | 'week') => {
      if (running.current) return;
      setPausing(span);
      void run('pause', () => client.engagement.pause({ for: span })).then((s) => {
        if (!s) return;
        setLoad({ state: 'ready', settings: s });
        if (s.pausedUntil) setToast(`${pausedTitle(new Date(s.pausedUntil))}.`);
      });
    },
    [client, run],
  );
  const resume = useCallback(
    () =>
      void run('resume', () => client.engagement.resume()).then((s) => {
        if (!s) return;
        setLoad({ state: 'ready', settings: s });
        setToast('Resumed. Rx reminds you as before.');
      }),
    [client, run],
  );

  return { load, retry, busy, pausing, error, pushDenied, save, pause, resume, toast, hideToast: useCallback(() => setToast(null), []), pushSupported: push.supported, openSettings: push.openSettings };
}
