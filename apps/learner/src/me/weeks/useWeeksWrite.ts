import { ApiCallError } from '@skillrx/api-client';
import type { WeeksSettingsBody, WeeksWritten } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { network } from '../../network/status';
import { useSession } from '../../session/context';
import { isNetworkError } from '../../states/failure';

export type WeeksToast = { text: string; undo?: () => void } | null;

export const WEEKS_FAILED = 'That did not go through. Nothing has changed.';
export const WEEKS_OFFLINE = 'You’re offline. Nothing has changed.';
export const WEEKS_MOVED = 'Your weeks changed on another device. This is how they stand now.';

/** The words for a failed write: offline, changed elsewhere (read again), or anything else. Nothing was written. */
export function failedWrite(e: unknown, online: boolean): { text: string; reread: boolean } {
  if (e instanceof ApiCallError && (e.code === 'PLAN_CHANGED' || e.code === 'WEEKS_STALE')) return { text: WEEKS_MOVED, reread: true };
  if (isNetworkError(e) && !online) return { text: WEEKS_OFFLINE, reread: false };
  return { text: WEEKS_FAILED, reread: false };
}

/**
 * Writes to Your weeks from Me and the Path: one row's Clear (a `PUT` of the settings without it) and the Path's Clear
 * (`clear`), each with an Undo that sends back `previous` at the new version. One write at a time. `onWritten` gets
 * the answer to show, or null when the screen must read again (the settings moved on another device).
 */
export function useWeeksWrite(onWritten: (w: WeeksWritten | null) => void) {
  const { client } = useSession();
  const [toast, setToast] = useState<WeeksToast>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const written = useRef(onWritten);
  written.current = onWritten;

  const run = useCallback(
    async (send: () => Promise<WeeksWritten>, done: (w: WeeksWritten) => WeeksToast) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setToast(null);
      try {
        const w = await send();
        written.current(w);
        setToast(done(w));
      } catch (e) {
        const f = failedWrite(e, network.online());
        if (f.reread) written.current(null);
        setToast({ text: f.text });
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [],
  );

  const undoOf = useCallback(
    (w: WeeksWritten) => () => {
      void run(
        () => client.path.putWeeks({ settings: w.previous, version: w.version }),
        () => null,
      );
    },
    [client, run],
  );

  /** Sends the settings as given (one row's Clear); `say` words the toast. */
  const put = useCallback(
    (settings: WeeksSettingsBody, version: number, say: string) =>
      run(
        () => client.path.putWeeks({ settings, version }),
        (w) => ({ text: say, undo: undoOf(w) }),
      ),
    [client, run, undoOf],
  );

  /** The Path's Clear: `say(changed)` words the toast; a Clear that changed nothing has no Undo (D-67 rule 10). */
  const clear = useCallback(
    (version: number, say: (changed: boolean) => string) =>
      run(
        () => client.path.clearWeeks({ version }),
        (w) => (w.version === version ? { text: say(false) } : { text: say(true), undo: undoOf(w) }),
      ),
    [client, run, undoOf],
  );

  return { toast, dismiss: useCallback(() => setToast(null), []), busy, put, clear };
}

