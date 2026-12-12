import { useCallback, useState } from 'react';
import { useSession } from '../session/context';
import { keepLoad, lastLoad } from '../states/lastLoad';

const KEY = 'library:subject';

/**
 * The subject the Library shows: null for the doctor's own, or the one they opened while their own has no notes yet.
 * Remembered for this run of the app (per doctor, in memory, like what a tab last showed), so coming back to the
 * Library tab returns to the notes they were reading and not to "on the way" again. Forgotten at sign-out and when a
 * goal switch is saved.
 */
export function useMeanwhileSubject(): [string | null, (subject: string | null) => void] {
  const who = useSession().doctor?.id;
  const [subject, set] = useState<string | null>(() => lastLoad<string | null>(KEY, who));
  const choose = useCallback(
    (next: string | null) => {
      keepLoad(KEY, who, next);
      set(next);
    },
    [who],
  );
  return [subject, choose];
}
