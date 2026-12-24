import { ApiCallError } from '@skillrx/api-client';
import type { WeeksSettingsBody, WeeksWritten } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { network } from '../../network/status';
import { useSession } from '../../session/context';
import { isNetworkError } from '../../states/failure';

export type WeeksToast = { text: string; undo?: () => void } | null;

export const WEEKS_FAILED = 'That did not go through. Nothing has changed.';
export const WEEKS_OFFLINE = 'You’re offline. Nothing has changed.';
export const WEEKS_MOVED = 'Your weeks changed since this page opened. This is how they stand now.';

// The version of the doctor's last write in this run of the app: a page that still shows an older one (its read was
// before the write) holds its Clear until it has read again, so it never sends a version it knows is behind.
const lastVersion = new Map<string, number>();
export const writtenVersion = (doctorId: string | undefined): number => (doctorId ? (lastVersion.get(doctorId) ?? -1) : -1);
export const noteWritten = (doctorId: string | undefined, version: number): void => {
  if (doctorId) lastVersion.set(doctorId, Math.max(writtenVersion(doctorId), version));
};

/** The words for a failed write: offline, changed elsewhere (read again), or anything else. Nothing was written. */
export function failedWrite(e: unknown, online: boolean): { text: string; reread: boolean } {
  if (e instanceof ApiCallError && (e.code === 'PLAN_CHANGED' || e.code === 'WEEKS_STALE')) return { text: WEEKS_MOVED, reread: true };
  if (isNetworkError(e) && !online) return { text: WEEKS_OFFLINE, reread: false };
  return { text: WEEKS_FAILED, reread: false };
}

/**
 * Writes to Your weeks from Me and Today: one row's Clear (a `PUT` of the settings without it) and the week card's Clear
 * (`clear`), each with an Undo that sends back `previous` at the new version. One write at a time. `onWritten` gets
 * the answer to show, or null when the screen must read again (the settings moved on another device).
 */
export function useWeeksWrite(onWritten: (w: WeeksWritten | null) => void) {
  const { client, doctor } = useSession();
  const who = doctor?.id;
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
        noteWritten(who, w.version);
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
    [who],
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

  /** The week card's Clear: `say(changed)` words the toast; a Clear that changed nothing has no Undo (D-67 rule 10). */
  const clear = useCallback(
    (version: number, say: (changed: boolean) => string) =>
      run(
        () => client.path.clearWeeks({ version }),
        (w) => (w.version === version ? { text: say(false) } : { text: say(true), undo: undoOf(w) }),
      ),
    [client, run, undoOf],
  );

  /** Shows a write made elsewhere (Apply in Plan with Rx) with its Undo, as if it were this screen's own. */
  const offer = useCallback(
    (w: WeeksWritten, text: string) => {
      noteWritten(who, w.version);
      setToast({ text, undo: undoOf(w) });
    },
    [who, undoOf],
  );

  return { toast, dismiss: useCallback(() => setToast(null), []), busy, put, clear, offer };
}


let applied: { w: WeeksWritten; at: number } | null = null;
/** Plan with Rx applied a change: the screen it goes back to shows "Your weeks are changed." with Undo (board PlanAppliedPhone). */
export const leaveApplied = (w: WeeksWritten, now = Date.now()): void => {
  applied = { w, at: now };
};
/** Taken once, within ten seconds. */
export const takeApplied = (now = Date.now()): WeeksWritten | null => {
  const a = applied;
  applied = null;
  return a && now - a.at <= 10_000 ? a.w : null;
};
export const APPLIED_TOAST = 'Your weeks are changed.';
