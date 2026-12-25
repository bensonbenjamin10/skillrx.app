import { useCallback, useState } from 'react';
import { useSession } from '../session/context';
import { keepLoad, lastLoad } from '../states/lastLoad';

const KEY = 'library:subject';

/** A subject opened meanwhile: its id for the server, its name for the line that says where the doctor is. */
export interface Meanwhile {
  id: string;
  name: string;
}

/**
 * The subject the Library shows: null for the doctor's own, or the one they opened while their own has no notes yet.
 * Remembered for this run of the app (per doctor, in memory, like what a tab last showed), so coming back to the
 * Library tab returns to the notes they were reading and not to "on the way" again. Its name is kept with it, so the
 * line that names it stands while its list is still loading. Read from what is kept each time the page draws, so it is
 * forgotten everywhere at sign-out and when a goal switch is saved.
 */
export function useMeanwhileSubject(): [Meanwhile | null, (subject: Meanwhile | null) => void] {
  const who = useSession().doctor?.id;
  const [, again] = useState(0);
  const choose = useCallback(
    (next: Meanwhile | null) => {
      keepLoad(KEY, who, next);
      again((n) => n + 1);
    },
    [who],
  );
  return [lastLoad<Meanwhile | null>(KEY, who), choose];
}
