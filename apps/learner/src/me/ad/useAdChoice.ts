import { AD_NOTICE_VERSION, type AdMeasurement } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onboardingError } from '../../onboarding/errors';
import { useSession } from '../../session/context';
import type { SwitchLine } from './copy';
import { keepAdMeasurement } from './lastRead';

type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; value: AdMeasurement };

/** The server keeps no choice yet (one deploy behind): the screen says it cannot load, as Reminder does. */
const NOT_YET = 'Ad measurement can’t be changed here yet. Try again later.';

/**
 * Me's ad measurement screen (spec rules 13 to 15): read afresh on open; the switch saves at once with the value
 * itself; the row's own line reports it. A failure puts the switch back with "Could not save."; no connection or no
 * answer in time says so and reads the value again, because a save that timed out may have gone through.
 */
export function useAdChoice() {
  const { client, doctor } = useSession();
  const id = doctor?.id ?? null;
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [line, setLine] = useState<SwitchLine>('rest');
  const saving = useRef(false);

  useEffect(() => {
    let live = true;
    client.identity
      .me()
      .then((me) => {
        if (!live) return;
        const v = me.adMeasurement ?? null;
        if (id) keepAdMeasurement(id, v);
        setLoad(v ? { state: 'ready', value: v } : { state: 'failed', message: NOT_YET });
      })
      .catch((e: unknown) => live && setLoad({ state: 'failed', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, id, attempt]);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  const toggle = useCallback(async () => {
    if (load.state !== 'ready' || saving.current) return;
    const was = load.value;
    const next = { ...was, allowed: !was.allowed };
    saving.current = true;
    setLoad({ state: 'ready', value: next });
    setLine('saving');
    try {
      const saved = await client.adMeasurement.set({ allowed: next.allowed, notice: AD_NOTICE_VERSION });
      setLoad({ state: 'ready', value: saved });
      if (id) keepAdMeasurement(id, saved);
      setLine('saved');
    } catch (e) {
      const lost = e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT');
      setLoad({ state: 'ready', value: was });
      setLine(lost ? 'offline' : 'failed');
      // A save that timed out may have gone through: read the value again when it can.
      if (lost)
        void client.identity
          .me()
          .then((me) => {
            const v = me.adMeasurement;
            if (!v) return;
            setLoad({ state: 'ready', value: v });
            if (id) keepAdMeasurement(id, v);
          })
          .catch(() => undefined);
    } finally {
      saving.current = false;
    }
  }, [client, id, load]);

  return { load, line, busy: line === 'saving', retry, toggle };
}
