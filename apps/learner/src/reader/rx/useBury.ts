import { useCallback, useEffect, useRef } from 'react';
import { useSession } from '../../session/context';
import type { HighlightList } from './useHighlights';

/** How long after a refused withdrawal it is sent again, and how often at most. */
const AGAIN_MS = 5000;
const TRIES = 3;

/**
 * Undoes on the server a keep whose outcome is not known (no answer, a timeout), so that it keeps nothing however late
 * it arrives and "Not kept" stays true. Sent again a few times; one that still did not get through waits for the
 * device to be back online. If it turns out something was kept after all, the highlights are listed again.
 */
export function useBury(list: HighlightList, online: boolean): (batchId: string) => void {
  const { client } = useSession();
  /** Calls in doubt whose withdrawal did not get through. */
  const doubt = useRef(new Set<string>());
  const bury = useCallback(
    (batchId: string, tries = TRIES) => {
      client.highlights.undo({ batchId }).then(
        (r) => r.removed > 0 && list.refresh(),
        () => (tries > 1 ? setTimeout(() => bury(batchId, tries - 1), AGAIN_MS) : doubt.current.add(batchId)),
      );
    },
    [client, list],
  );
  useEffect(() => {
    if (!online) return;
    const ids = [...doubt.current];
    doubt.current.clear();
    ids.forEach((id) => bury(id));
  }, [online, bury]);
  return useCallback((batchId: string) => bury(batchId), [bury]);
}
