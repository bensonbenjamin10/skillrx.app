import type { Me, OnboardingOptions, OnboardingStep, PathProfile, UpdatePathProfileBody } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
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

/** Loads what onboarding needs (options, profile, name) and saves answers one at a time, in order. */
export function useOnboarding() {
  const { client, doctor, signOut } = useSession();
  const doctorId = doctor?.id ?? '';
  const cached = cache?.doctorId === doctorId ? cache.data : null;
  const [load, setLoad] = useState<Load>(cached ? { state: 'ready', data: cached } : { state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const chain = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (!doctorId || (cache?.doctorId === doctorId && attempt === 0)) return;
    let live = true;
    Promise.all([client.curriculum.onboardingOptions(), client.path.getProfile(), client.identity.me()])
      .then(([options, { profile }, me]) => {
        // The answers belong to someone other than the doctor this device thinks is signed in (a stale session
        // after another doctor signed in elsewhere in the app): show nothing of them, and sign in again.
        if (me.id !== doctorId) {
          cache = null;
          if (live) void signOut().catch(() => undefined);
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

  const put = useCallback((data: Partial<OnboardingData>) => {
    setLoad((l) => {
      if (l.state !== 'ready') return l;
      const next = { ...l.data, ...data };
      cache = { doctorId, data: next };
      return { state: 'ready', data: next };
    });
  }, [doctorId]);

  /** Saves answers. Saves run one after another, so the last answer tapped is the one the server keeps. */
  const save = useCallback(
    (body: UpdatePathProfileBody): Promise<PathProfile | null> => {
      setSaving(true);
      setSaveError(null);
      const run = chain.current.then(async () => {
        try {
          const { profile } = await client.path.updateProfile(body);
          put({ profile });
          return profile;
        } catch (e) {
          setSaveError(onboardingError(e));
          return null;
        }
      });
      chain.current = run;
      void run.finally(() => chain.current === run && setSaving(false));
      return run;
    },
    [client, put],
  );

  const rename = useCallback(
    async (displayName: string): Promise<boolean> => {
      try {
        put({ me: await client.identity.updateMe({ displayName }) });
        return true;
      } catch (e) {
        setSaveError(onboardingError(e));
        return false;
      }
    },
    [client, put],
  );

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { load, save, rename, saving, saveError, retry };
}
