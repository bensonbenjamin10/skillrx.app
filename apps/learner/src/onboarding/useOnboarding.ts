import type { Me, OnboardingOptions, OnboardingStep, PathProfile } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useSession, type SessionValue } from '../session/context';
import { keepAdMeasurement } from '../me/ad/lastRead';
import { noteHold } from '../me/deletion/hold';
import { forgetOnSignOut } from '../session/signedOut';
import { onboardingError } from './errors';

export interface OnboardingData {
  options: OnboardingOptions;
  profile: PathProfile | null;
  me: Me;
}

/**
 * The last answers this device saw, for the signed-in doctor, so moving between onboarding steps doesn't flash a
 * loader. The server stays the authority: every save returns the profile as the server holds it, and that replaces
 * this. Forgotten on every sign-out and sign-in.
 */
let cache: { doctorId: string; data: OnboardingData } | null = null;
forgetOnSignOut(() => {
  cache = null;
});

/**
 * Loads a doctor's onboarding data into the device cache and says where they belong, so sign-in can go straight to
 * that screen, already filled, instead of passing through Welcome and a loader.
 */
export async function primeOnboarding(client: SessionValue['client'], doctorId: string): Promise<OnboardingStep | null> {
  const [options, { profile }, me] = await Promise.all([
    client.curriculum.onboardingOptions(),
    client.path.getProfile(),
    client.identity.me(),
  ]);
  if (me.id !== doctorId) return null; // not this doctor's answers: keep nothing, let Welcome sort it out
  cache = { doctorId, data: { options, profile, me } };
  noteHold(doctorId, me.deletion);
  keepAdMeasurement(doctorId, me.adMeasurement ?? null);
  return profile?.completedAt ? 'done' : (profile?.step ?? 'stage');
}

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: OnboardingData };

/** Loads what says where a signed-in doctor belongs (options, profile, name). */
export function useOnboarding() {
  const { client, doctor, signOut } = useSession();
  const doctorId = doctor?.id ?? '';
  const cached = cache?.doctorId === doctorId ? cache.data : null;
  const [load, setLoad] = useState<Load>(cached ? { state: 'ready', data: cached } : { state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!doctorId || (cache?.doctorId === doctorId && attempt === 0)) return;
    let live = true;
    Promise.all([client.curriculum.onboardingOptions(), client.path.getProfile(), client.identity.me()])
      .then(([options, { profile }, me]) => {
        // The answers belong to someone other than the doctor this device thinks is signed in (a stale session
        // after another doctor signed in elsewhere in the app): show nothing of them, and sign in again.
        if (me.id !== doctorId) {
          cache = null;
          if (live) void signOut({ notHers: true }).catch(() => undefined);
          return;
        }
        // A screen that has gone away must not overwrite answers saved since it asked.
        if (!live) return;
        const data = { options, profile, me };
        cache = { doctorId, data };
        noteHold(doctorId, me.deletion);
        keepAdMeasurement(doctorId, me.adMeasurement ?? null);
        setLoad({ state: 'ready', data });
      })
      .catch((e: unknown) => live && setLoad({ state: 'error', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, doctorId, attempt, signOut]);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { load, retry };
}
