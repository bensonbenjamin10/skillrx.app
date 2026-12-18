import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { inkHiddenNow, loadInkHidden, saveInkHidden } from '../prefs';
import { PEN_ON } from './flag';

/** "Show my ink": `shown` null until her preference is read (a moment on phone and tablet, never on the web). */
export interface ShowInk {
  shown: boolean | null;
  set: (shown: boolean) => void;
}

/**
 * "Show my ink" (R1-170; boards PenMarks, PenStates "Ink hidden"), the signed-in doctor's preference on this device
 * (`prefs`). The reader waits for it before the note shows, so her ink never flashes on and then off.
 */
function useShowInkOn(): ShowInk {
  const id = useSession().doctor?.id ?? '';
  const [shown, setShown] = useState<{ id: string; on: boolean | null }>(() => ({ id, on: nowFor(id) }));
  const on = shown.id === id ? shown.on : nowFor(id);
  useEffect(() => {
    if (on !== null) return;
    let live = true;
    void loadInkHidden(id).then((hidden) => live && setShown({ id, on: !hidden }));
    return () => {
      live = false;
    };
  }, [id, on]);
  const set = useCallback(
    (next: boolean) => {
      setShown({ id, on: next });
      void saveInkHidden(id, !next);
    },
    [id],
  );
  return { shown: on, set };
}

const nowFor = (id: string): boolean | null => {
  const hidden = inkHiddenNow(id);
  return hidden === null ? null : !hidden;
};

const OFF: ShowInk = { shown: true, set: () => {} };
const useShowInkOff = (): ShowInk => OFF;

/** With the pen off: always shown, nothing read. */
export const useShowInk: () => ShowInk = PEN_ON ? useShowInkOn : useShowInkOff;
