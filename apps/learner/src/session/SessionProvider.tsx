import { createClient, SessionManager } from '@skillrx/api-client';
import type { DoctorSummary, Session } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { API_URL } from '../api';
import { SessionContext, type SessionStatus, type SessionValue } from './context';
import { forgetSignedOutDoctor } from './signedOut';
import { sessionStore } from './store';

/** Holds the one client and session manager for the app, and whether the doctor is signed in. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [doctor, setDoctor] = useState<DoctorSummary | null>(null);
  const [attempt, setAttempt] = useState(0);

  const { manager, client } = useMemo(() => {
    const m = new SessionManager({ baseUrl: API_URL }, sessionStore, () => {
      forgetSignedOutDoctor();
      setDoctor(null);
      setStatus('signedOut');
    });
    return { manager: m, client: createClient({ baseUrl: API_URL, getToken: m.getToken }) };
  }, []);

  useEffect(() => {
    let live = true;
    // Signed in means a session is stored; an expiring access token is refreshed in the background, and only an
    // UNAUTHENTICATED answer (onSignedOut) ends it. Being offline at start is not a reason to look signed out.
    manager
      .stored()
      .then((s) => {
        if (!live) return;
        setDoctor(s?.doctor ?? null);
        setStatus(s ? 'signedIn' : 'signedOut');
        if (s) manager.current().catch(() => undefined);
      })
      // Storage that can't be read at start (locked keychain, blocked web storage): ask to sign in, delete nothing.
      .catch(() => live && setStatus('signedOut'));
    return () => {
      live = false;
    };
  }, [manager, attempt]);

  const signedIn = useCallback(
    async (s: Session) => {
      await manager.signedIn(s);
      forgetSignedOutDoctor();
      setDoctor(s.doctor);
      setStatus('signedIn');
    },
    [manager],
  );
  const signOut = useCallback(async () => {
    await manager.signOut();
    forgetSignedOutDoctor();
    setDoctor(null);
    setStatus('signedOut');
  }, [manager]);
  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo<SessionValue>(
    () => ({ status, doctor, client, manager, signedIn, signOut, retry }),
    [status, doctor, client, manager, signedIn, signOut, retry],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
