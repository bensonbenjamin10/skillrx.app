import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useSession } from '../session/context';
import { fromLink, openDue } from './opens';

/**
 * Tells the server the signed-in app was opened (R1-211): at start, on each return to the foreground (at most every
 * ten minutes), and on the web with the reminder's message id when its WhatsApp link opened the app (`?m=`, taken off
 * the address at once). Ends the doctor's "away" days; a lost call is only a lost count, never an error she sees.
 */
export function useAppOpened(): void {
  const { status, client } = useSession();
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (status !== 'signedIn') return;
    const tell = (message?: string) => {
      last.current = Date.now();
      void client.engagement.opened(message ? { message } : {}).catch(() => undefined);
    };
    const link = Platform.OS === 'web' && typeof window !== 'undefined' ? fromLink(window.location.href) : null;
    if (link) window.history.replaceState(window.history.state, '', link.without);
    if (link?.message) tell(link.message);
    else if (openDue(last.current, Date.now())) tell();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && openDue(last.current, Date.now())) tell();
    });
    return () => sub.remove();
  }, [status, client]);
}
