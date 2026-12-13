import type { Weeks, WeeksWritten } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { onboardingError } from '../../onboarding/errors';
import { useSession } from '../../session/context';

export type WeeksLoad = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; weeks: Weeks | null };

/**
 * Me → Your weeks: the doctor's settings as the server holds them (`GET /v1/path/weeks`). A write's answer replaces
 * what is shown at once (`take`), and a read that left before it never puts an older version back; null reads again (the settings moved elsewhere). `weeks` is null until setup is
 * finished or while the goal cannot be planned.
 */
export function useYourWeeks() {
  const { client } = useSession();
  const [load, setLoad] = useState<WeeksLoad>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    client.path
      .weeks()
      .then(({ weeks }) => live && setLoad((l) => (l.state === 'ready' && l.weeks && weeks && l.weeks.version > weeks.version ? l : { state: 'ready', weeks })))
      .catch((e: unknown) => live && setLoad((l) => (l.state === 'ready' ? l : { state: 'failed', message: onboardingError(e) })));
    return () => {
      live = false;
    };
  }, [client, attempt]);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  const take = useCallback((w: WeeksWritten | null) => {
    if (!w) return setAttempt((n) => n + 1);
    setLoad((l) => (l.state === 'ready' && l.weeks ? { state: 'ready', weeks: { ...l.weeks, yourWeeks: w.yourWeeks, settings: w.settings, version: w.version } } : l));
  }, []);
  return { load, retry, take };
}
