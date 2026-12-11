import { router } from 'expo-router';
import { useEffect } from 'react';
import { useSession } from '../session/context';
import { push } from './device';

/**
 * A tapped reminder opens the route it carries (Today), once the doctor is signed in on this install. Signed out, the
 * app stays where it starts (sign-in); the reminder was for a doctor who is no longer here.
 */
export function usePushOpen(): void {
  const { status } = useSession();
  useEffect(() => {
    if (status !== 'signedIn') return;
    // navigate, not push: a doctor already on Today (or with Today under them) goes back to it, not to a second copy.
    return push.onOpen((url) => router.navigate(url as never));
  }, [status]);
}
