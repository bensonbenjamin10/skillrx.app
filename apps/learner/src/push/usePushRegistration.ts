import { useEffect, useRef } from 'react';
import { useSession } from '../session/context';
import { push } from './device';

/**
 * On every signed-in start (and after each sign-in), if the doctor already allowed notifications on this install,
 * registers its current push token with the server: tokens change (a reinstall, a restore), and a first registration
 * that failed offline is retried here. Never asks for permission; asking happens only after the first win or from
 * the reminder screen.
 */
export function usePushRegistration(): void {
  const { status, doctor, client } = useSession();
  const done = useRef<string | null>(null);
  const id = status === 'signedIn' ? (doctor?.id ?? null) : null;
  useEffect(() => {
    if (!push.supported || !id || done.current === id) return;
    done.current = id;
    void push
      .current()
      .then((device) => (device ? client.messaging.registerPushDevice(device) : undefined))
      .catch(() => console.warn('PUSH_REGISTER_FAILED: the push token was not registered; retried on the next start'));
  }, [client, id]);
}
