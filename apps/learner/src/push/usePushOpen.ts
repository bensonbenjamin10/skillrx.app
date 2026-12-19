import { router } from 'expo-router';
import { useEffect } from 'react';
import { useSession } from '../session/context';
import { push } from './device';

/**
 * A tapped reminder opens the route it carries (Today), once the doctor is signed in on this install, and tells the
 * server which message opened the app (R1-211). Signed out, the app stays where it starts (sign-in); the reminder was
 * for a doctor who is no longer here.
 */
export function usePushOpen(): void {
  const { status, client } = useSession();
  useEffect(() => {
    if (status !== 'signedIn') return;
    return push.onOpen((url, message) => {
      if (message) void client.engagement.opened({ message }).catch(() => undefined);
      // navigate, not push: a doctor already on Today (or with Today under them) goes back to it, not to a second copy.
      router.navigate(url as never);
    });
  }, [status, client]);
}
