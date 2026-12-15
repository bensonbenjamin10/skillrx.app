import { ApiCallError, createClient, SessionManager } from '@skillrx/api-client';
import { CLIENT_HEADER, WEB_CLIENT, type DoctorSummary, type Session } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { API_URL } from '../api';
import { store } from '../checkout/store/store';
import { network } from '../network/status';
import { push } from '../push/device';
import { carry } from '../reader/rx/carry';
import { forgetLoads } from '../states/lastLoad';
import { SessionContext, type SessionStatus, type SessionValue } from './context';
import { owedSignOut } from './owedSignOut';
import { forgetSignedOutDoctor } from './signedOut';
import { isWeb, sessionStore } from './store';

/** On the web every call says it is the web app and carries the httpOnly refresh cookie (sent only to /v1/auth). */
const transport = isWeb ? { headers: { [CLIENT_HEADER]: WEB_CLIENT }, credentials: 'include' as const } : {};
/** Every call tells the network status what it found (native infers offline from the app's own calls). */
const observed = network.observe((input, init) => fetch(input, init));

/** Holds the one client and session manager for the app, and whether the doctor is signed in. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [doctor, setDoctor] = useState<DoctorSummary | null>(null);
  const [attempt, setAttempt] = useState(0);

  const { manager, client } = useMemo(() => {
    const m = new SessionManager({ baseUrl: API_URL, ...transport, fetch: observed, webCookie: isWeb }, sessionStore, () => {
      forgetSignedOutDoctor({ kind: 'ended' });
      setDoctor(null);
      setStatus('signedOut');
    });
    const c = createClient({ baseUrl: API_URL, ...transport, fetch: observed, getToken: m.getToken });
    // While offline, the health check is how an inferred status notices the way back.
    network.setProbe(() => c.ops.health());
    return { manager: m, client: c };
  }, []);

  // A sign-out made offline earlier is sent now; it ends once the server answers (any answer).
  useEffect(() => {
    void owedSignOut
      .load()
      .then(async (owed) => owed && (await manager.retrySignOut(owed)) && owedSignOut.clear())
      .catch(() => undefined);
  }, [manager]);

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
      // Storage that can't be read at start (locked keychain): ask to sign in, delete nothing. On the web the start is a
      // cookie refresh: offline or a server error there is "unreachable" (Try again), not signed out.
      .catch((e: unknown) => {
        if (!live) return;
        const transient = e instanceof ApiCallError && !['UNAUTHENTICATED', 'FORBIDDEN', 'VALIDATION_FAILED'].includes(e.code);
        setStatus(isWeb && transient ? 'unreachable' : 'signedOut');
      });
    return () => {
      live = false;
    };
  }, [manager, attempt]);

  const signedIn = useCallback(
    async (s: Session) => {
      await manager.signedIn(s);
      forgetSignedOutDoctor({ kind: 'signedIn', doctorId: s.doctor.id });
      setDoctor(s.doctor);
      setStatus('signedIn');
    },
    [manager],
  );
  const signOut = useCallback(async () => {
    // This install's push token (never asks), so the server stops sending it this doctor's reminders. Waits at most
    // 3 s: signing out never hangs on the push service.
    const token = await Promise.race([push.current().then((d) => d?.token ?? null), new Promise<null>((r) => setTimeout(() => r(null), 3000))]).catch(() => null);
    const owed = await manager.signOut(token);
    if (owed) await owedSignOut.save(owed);
    forgetSignedOutDoctor({ kind: 'asked' });
    // What the tabs last showed is this doctor's: gone with the session. So is a question waiting for its note to reload.
    forgetLoads();
    carry.drop();
    setDoctor(null);
    setStatus('signedOut');
  }, [manager]);
  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  }, []);

  // The store learns who is signed in at once, so purchases finished outside the app reach this doctor (ADR-0007).
  useEffect(() => void store.identify(doctor?.id ?? null), [doctor?.id]);

  const value = useMemo<SessionValue>(
    () => ({ status, doctor, client, manager, signedIn, signOut, retry }),
    [status, doctor, client, manager, signedIn, signOut, retry],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
