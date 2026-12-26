import { AD_NOTICE_VERSION, type AdMeasurement } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onboardingError } from '../../onboarding/errors';
import { useSession } from '../../session/context';
import type { SwitchLine } from './copy';
import { APP_VERSION } from './appVersion';
import { keepAdMeasurement } from './lastRead';

type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; value: AdMeasurement };

/** The server keeps no choice yet (one deploy behind): the screen says it cannot load, as Reminder does. */
/** When to read the value again after a save that got no answer. */
const REREAD_MS = [0, 3000, 10_000, 30_000];

const NOT_YET = 'Ad measurement can’t be changed here yet. Try again later.';

/**
 * Me's ad measurement screen (spec rules 13 to 15): read afresh on open; the switch saves at once with the value
 * itself; the row's own line reports it. A failure puts the switch back with "Could not save."; no connection or no
 * answer in time says so and reads the value again, because a save that timed out may have gone through.
 */
export function useAdChoice() {
  const { client, doctor, signOut } = useSession();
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

  // Each tap is numbered: an answer or a re-read for an older tap never overwrites a newer one (review M2).
  const seq = useRef(0);
  const reread = useCallback(
    async (mine: number, wanted: boolean, take: (v: AdMeasurement, l: SwitchLine) => void) => {
      for (const wait of REREAD_MS) {
        await new Promise((r) => setTimeout(r, wait));
        if (mine !== seq.current) return;
        try {
          const v = (await client.identity.me()).adMeasurement;
          if (v) take(v, v.allowed === wanted ? 'saved' : 'offline');
          return;
        } catch {
          // Still no connection: try again after the next wait.
        }
      }
    },
    [client],
  );

  const toggle = useCallback(async () => {
    if (load.state !== 'ready' || saving.current) return;
    const was = load.value;
    const next = { ...was, allowed: !was.allowed };
    const mine = ++seq.current;
    saving.current = true;
    setLoad({ state: 'ready', value: next });
    setLine('saving');
    const take = (v: AdMeasurement, l: SwitchLine) => {
      if (mine !== seq.current) return;
      setLoad({ state: 'ready', value: v });
      if (id) keepAdMeasurement(id, v);
      setLine(l);
    };
    try {
      take(await client.adMeasurement.set({ allowed: next.allowed, notice: AD_NOTICE_VERSION, app: APP_VERSION }), 'saved');
    } catch (e) {
      const lost = e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT');
      // An account whose deletion has begun is signed out, as everywhere else (server rule: 410 ACCOUNT_DELETED).
      if (e instanceof ApiCallError && e.code === 'ACCOUNT_DELETED') void signOut({ accountGone: true }).catch(() => undefined);
      if (mine === seq.current) {
        setLoad({ state: 'ready', value: was });
        setLine(lost ? 'offline' : 'failed');
      }
      // A save that timed out may have gone through: read the value again, a few times while the connection is
      // down; if it did go through, the line says so instead of asking her to try again.
      if (lost) void reread(mine, next.allowed, take);
    } finally {
      saving.current = false;
    }
  }, [client, id, load, reread, signOut]);

  return { load, line, busy: line === 'saving', retry, toggle };
}
