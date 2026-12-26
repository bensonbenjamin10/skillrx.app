import { ApiCallError, createClient, SessionManager, type BadResponseReport } from '@skillrx/api-client';
import { CLIENT_HEADER, WEB_CLIENT, type DoctorSummary, type Session } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { API_URL } from '../api';
import { store } from '../checkout/store/store';
import { networkWiring } from '../network/core';
import { loggedFetch } from '../network/netLog';
import { network } from '../network/status';
import { push } from '../push/device';
import { logCode } from '../reader/ink/log';
import { carry } from '../reader/rx/carry';
import { forgetLoads } from '../states/lastLoad';
import { SessionContext, type SessionStatus, type SessionValue } from './context';
import './keptInTab';
import { owedSignOut } from './owedSignOut';
import { forgetSignedOutDoctor, sendUnsent } from './signedOut';
import { isWeb, sessionStore } from './store';

/** On the web every call says it is the web app and carries the httpOnly refresh cookie (sent only to /v1/auth). */
const transport = isWeb ? { headers: { [CLIENT_HEADER]: WEB_CLIENT }, credentials: 'include' as const } : {};
/**
 * Every call tells the network status what it found (native infers offline from the app's own calls), and one that
 * failed says why in the device log, release builds too (`NET_FAIL`, `NET_STATUS`). The app's client tells it once per
 * call, after its retries (`onNetwork`), so a dropped try that the next one recovers never flashes the offline strip
 * (RCA build 4); the session's own calls and the offline probe try once, so each fetch is the whole call there.
 */
const wiring = networkWiring(network, loggedFetch((input, init) => fetch(input, init), logCode));
/**
 * An answer that was not ours or did not match its contract, in the device log: declared route, status, trace id, and
 * the first three issues' field paths and messages (contract words, never the server's values).
 */
const onBadResponse = (r: BadResponseReport) =>
  logCode('BAD_RESPONSE', {
    method: r.method,
    path: r.path,
    status: r.status,
    trace: r.traceId,
    json: r.json,
    issues: r.issues.length,
    first: r.issues.slice(0, 3).map((i) => `${i.path}: ${i.message}`).join('; '),
  });
/** A read tried again after a dropped, slow or cut reply (RCA 16 Dec), in the device log, so a test sees retries work. */
const onRetry = (r: { method: string; path: string; nextTry: number; reason: string }) => logCode('NET_RETRY', r);
/** Which code this build is (EXPO_PUBLIC_COMMIT, set when the build is cut), so an install can be checked against main. */
logCode('APP_BUILD', { commit: process.env.EXPO_PUBLIC_COMMIT ?? 'unknown', api: API_URL });

/** Holds the one client and session manager for the app, and whether the doctor is signed in. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [doctor, setDoctor] = useState<DoctorSummary | null>(null);
  const [attempt, setAttempt] = useState(0);

  const { manager, client } = useMemo(() => {
    const m = new SessionManager({ baseUrl: API_URL, ...transport, ...wiring.once, webCookie: isWeb, onBadResponse }, sessionStore, () => {
      forgetSignedOutDoctor({ kind: 'ended' });
      setDoctor(null);
      setStatus('signedOut');
    });
    const c = createClient({ baseUrl: API_URL, ...transport, ...wiring.app, getToken: m.getToken, onBadResponse, onRetry });
    // While offline, the health check is how an inferred status notices the way back: one try each time, so a probe
    // never outlasts the next one's turn.
    const probe = createClient({ baseUrl: API_URL, ...transport, ...wiring.once, onBadResponse, readRetries: 0 });
    network.setProbe(() => probe.ops.health());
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
  const signOut = useCallback(async (why?: { accountGone?: boolean; notHers?: boolean }) => {
    const atMost3s = new Promise<null>((r) => setTimeout(() => r(null), 3000));
    // Two things while she is still signed in, waiting at most 3 s, so signing out never hangs: this install's push token
    // (never asks), so the server stops sending it this doctor's reminders; and her ink not yet sent (R1-330).
    const [token] = await Promise.all([
      Promise.race([push.current().then((d) => d?.token ?? null), atMost3s]).catch(() => null),
      why?.accountGone || why?.notHers ? null : Promise.race([sendUnsent(), atMost3s]),
    ]);
    const owed = await manager.signOut(token);
    if (owed) await owedSignOut.save(owed);
    forgetSignedOutDoctor({ kind: 'asked', accountGone: why?.accountGone });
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
