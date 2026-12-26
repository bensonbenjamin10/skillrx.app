import type { GoalChange, PathProfile, PublicPreviewOptions, SwitchBody, SwitchPreviewResponse } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onboardingError } from '../onboarding/errors';
import { choicesFor, isClosed, withClosed } from '../pickers/stages';
import { useSession } from '../session/context';
import { stillNeeds, type Preview } from './model';

export type { Preview } from './model';

export interface SwitchData {
  /** The catalogue as the opening's pickers show it: shelves, other names, live notes, countries. */
  options: PublicPreviewOptions;
  /** The catalogue with the closed stages in it (ADR-0050), to name an earlier goal. */
  names: PublicPreviewOptions;
  /** Her saved stage is closed: leaving it is one way for now. */
  closed: boolean;
  /** The goal as saved: what Cancel leaves untouched. */
  saved: PathProfile;
  /** The day the saved plan's last note is laid on. */
  finishBy: string | null;
  /** The newest switch, for "Earlier: …". */
  earlier: GoalChange | null;
}

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: SwitchData };

/**
 * Change my goal's data (spine step 14): the choices, the saved goal and the newest switch, loaded each time it
 * opens; the change being made (a patch on the saved goal, nothing saved); the server's preview of it, asked
 * again after every change (only the newest answer is shown); and the confirm, one save of the whole change.
 */
export function useSwitch(open: boolean, initial?: SwitchBody) {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [patch, setPatch] = useState<SwitchBody>({});
  const [preview, setPreview] = useState<Preview>({ state: 'none' });
  // The last goal the server accepted for this change, shown while it works on the next one or after it refuses.
  const [lastGood, setLastGood] = useState<SwitchPreviewResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const asked = useRef(0);

  const ask = useCallback(
    (next: SwitchBody, options: PublicPreviewOptions) => {
      const n = ++asked.current;
      if (!Object.keys(next).length || stillNeeds(options.segments, next)) return setPreview({ state: 'none' });
      setPreview({ state: 'loading' });
      client.path
        .previewSwitch(next)
        .then((data) => {
          if (n !== asked.current) return;
          setPreview({ state: 'ready', data });
          setLastGood(data);
        })
        .catch((e: unknown) => n === asked.current && setPreview({ state: 'error', message: onboardingError(e) }));
    },
    [client],
  );

  useEffect(() => {
    if (!open) return;
    let live = true;
    setPatch({});
    setPreview({ state: 'none' });
    setLastGood(null);
    setSaveError(null);
    Promise.all([client.publicSite.pathPreview(), client.path.getProfile(), client.path.goalHistory(), client.path.today()])
      .then(([{ options: all }, { profile }, { changes }, { today }]) => {
        if (!live) return;
        if (!profile) setLoad({ state: 'error', message: 'Finish setting up your path first.' });
        else {
          const options = choicesFor(all, profile.segment);
          setLoad({ state: 'ready', data: { options, names: withClosed(all), closed: isClosed(all, profile.segment), saved: profile, finishBy: today?.finishBy ?? null, earlier: changes[0] ?? null } });
          // Opened with a change already made (her answers from the opening, ADR-0034 §4): previewed at once.
          if (initial) {
            setPatch(initial);
            ask(initial, options);
          }
        }
      })
      .catch((e: unknown) => live && setLoad({ state: 'error', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, open, attempt]); // `initial` is read as it opens, as the saved goal is

  const change = useCallback(
    (next: SwitchBody) => {
      setPatch(next);
      setSaveError(null);
      if (load.state === 'ready') ask(next, load.data.options);
    },
    [ask, load],
  );

  /** Saves the whole change at once; the server re-plans and keeps the earlier goal in the history. */
  const confirm = useCallback(async (): Promise<boolean> => {
    setSaving(true);
    setSaveError(null);
    try {
      await client.path.updateProfile({ ...patch, complete: true });
      return true;
    } catch (e) {
      setSaveError(onboardingError(e));
      return false;
    } finally {
      setSaving(false);
    }
  }, [client, patch]);

  const retry = useCallback(() => {
    if (load.state !== 'ready') {
      setLoad({ state: 'loading' });
      setAttempt((a) => a + 1);
    } else ask(patch, load.data.options);
  }, [ask, load, patch]);

  return { load, patch, change, preview, lastGood, confirm, saving, saveError, retry };
}
