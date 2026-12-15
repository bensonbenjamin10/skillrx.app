import type { WatchLaterItem } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { LISTEN_ON } from '../listen/flag';
import { endList } from '../listen/media';

/**
 * What waits in Watch later in this note, for My marks (board PenStates "My marks, nothing yet"; design pass W1 on
 * R1-163): read (`GET …/watch-later`) each time My marks opens, so an add made while listening shows there after the
 * end card has closed. Only the videos and lessons still waiting and still shown in the note, in the note's order.
 * Listen is the only way in today, so without it nothing is asked; a list that cannot be read shows nothing, and My
 * marks' Try again asks again. Closed, the list is let go, so a reopen never draws the last visit's list (review M1).
 */
export function useWaiting(slug: string, ids: readonly string[], open: boolean) {
  const { client } = useSession();
  const [items, setItems] = useState<WatchLaterItem[]>([]);
  const [asked, setAsked] = useState(0);
  const order = useRef(ids);
  order.current = ids;
  useEffect(() => {
    if (!LISTEN_ON || !open) return void setItems([]);
    let live = true;
    client.watchLater.list({ slug }).then(
      (r) => live && setItems(endList(r.items, order.current)),
      () => live && setItems([]),
    );
    return () => {
      live = false;
    };
  }, [client, slug, open, asked]);
  const again = useCallback(() => setAsked((n) => n + 1), []);
  return { items, again };
}
