import type { Backlinks } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';

/** The end of the note's other places: on their way, here, failed (with a way to ask again), or nothing to show. */
export type BacklinksState = { kind: 'loading' } | { kind: 'ready'; links: Backlinks } | { kind: 'failed'; retry: () => void } | { kind: 'none' };

/**
 * Where else this note comes up (R1-20c `backlinks`), asked once when the end of the note is drawn. Offline it is not
 * asked and nothing shows (it is asked when she is back online); a failure shows a strip with Try again (board
 * LinkStates, "couldn't load them"), which never holds up the rest of the end of the note.
 */
export function useBacklinks(topic: string): BacklinksState {
  const { client } = useSession();
  const online = useOnline();
  const [got, setGot] = useState<{ topic: string; links: Backlinks } | null>(null);
  const [failed, setFailed] = useState(false);
  const [asks, setAsks] = useState(0);
  const have = got?.topic === topic ? got.links : null;
  useEffect(() => {
    if (have || !online) return;
    let live = true;
    setFailed(false);
    client.concepts.backlinks({ slug: topic }).then(
      (links) => live && setGot({ topic, links }),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
    // `asks`: Try again asks once more.
  }, [topic, online, client, have, asks]);
  const retry = useCallback(() => setAsks((n) => n + 1), []);
  if (have) return { kind: 'ready', links: have };
  if (!online) return { kind: 'none' };
  return failed ? { kind: 'failed', retry } : { kind: 'loading' };
}
