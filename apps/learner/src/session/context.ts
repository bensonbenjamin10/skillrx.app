import type { SessionManager, SkillRxClient } from '@skillrx/api-client';
import type { DoctorSummary, Session } from '@skillrx/contracts';
import { createContext, useContext } from 'react';

export type SessionStatus = 'loading' | 'signedOut' | 'signedIn' | 'unreachable';

export interface SessionValue {
  status: SessionStatus;
  doctor: DoctorSummary | null;
  client: SkillRxClient;
  manager: SessionManager;
  /** Call after a successful verify: stores the session and switches the app to signed in. */
  signedIn: (session: Session) => Promise<void>;
  signOut: () => Promise<void>;
  /** Try again after `unreachable`. */
  retry: () => void;
}

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const v = useContext(SessionContext);
  if (!v) throw new Error('useSession outside <SessionProvider>');
  return v;
}
