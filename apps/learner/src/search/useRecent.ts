import { useCallback, useEffect, useState } from 'react';
import { deviceStore } from '../session/deviceStore';
import { useSession } from '../session/context';
import { recentOf, withRecent } from './recent';

/** One store for the whole app: deleted on sign-out with the rest of the doctor's device values. */
const store = deviceStore('skillrx.search.recent.v1');

/**
 * The doctor's recent searches on this device (board SearchStartPhone): read when Search opens, a search put first
 * when it is made, "Clear" empties it. A list that cannot be kept still holds for this visit.
 */
export function useRecent() {
  const { doctor } = useSession();
  const id = doctor?.id ?? '';
  const [words, setWords] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    store.read().then(
      (raw) => live && setWords(recentOf(raw, id)),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [id]);
  const keep = useCallback(
    (change: (list: string[]) => string[]) => {
      setWords(change);
      void store
        .queued(async () => {
          const next = change(recentOf(await store.read(), id));
          await store.write(next.length ? JSON.stringify({ doctor: id, words: next }) : null);
        })
        .catch(() => undefined);
    },
    [id],
  );
  const add = useCallback((w: string) => keep((list) => withRecent(list, w)), [keep]);
  const clear = useCallback(() => keep(() => []), [keep]);
  return { words, add, clear };
}
