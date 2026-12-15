import { ApiCallError } from '@skillrx/api-client';
import type { WatchLaterItem } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { LISTEN_ON } from '../listen/flag';
import { endList } from '../listen/media';
import { createWaitingHold, notRemovedLine, shownWaiting, withoutItem } from './waitingHold';

/**
 * What waits in Watch later in this note, for My marks (board PenStates "My marks, nothing yet"; design pass W1 on
 * R1-163): read (`GET …/watch-later`) each time My marks opens, so an add made while listening shows there after the
 * end card has closed. Only the videos and lessons still waiting and still shown in the note, in the note's order.
 * Listen is the only way in today, so without it nothing is asked; a list that cannot be read shows nothing, and My
 * marks' Try again asks again. Closed, the list is let go, so a reopen never draws the last visit's list (review M1).
 *
 * Taking one off (R1-165, the design pass's ruling): `remove` holds the removal while My marks' toast offers Undo, and
 * `flush` sends it (`waitingHold.ts`); one that does not get through is back in the card, and `onFail` says so. Leaving
 * the note sends what is held. `done`: a video or lesson played to its end is marked watched, and leaves the card.
 */
export function useWaiting(slug: string, ids: readonly string[], open: boolean, onFail: (line: { lead: string; text: string }) => void) {
  const { client } = useSession();
  const online = useOnline();
  const [items, setItems] = useState<WatchLaterItem[]>([]);
  const [asked, setAsked] = useState(0);
  const [held, setHeld] = useState<string | null>(null);
  const order = useRef(ids);
  order.current = ids;
  const now = useRef({ client, slug, online, onFail });
  now.current = { client, slug, online, onFail };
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

  const hold = useMemo(
    () =>
      createWaitingHold((blockId) => now.current.client.watchLater.remove({ slug: now.current.slug, blockId }), {
        gone: (b) => setItems((all) => withoutItem(all, b)),
        back: () => now.current.onFail(notRemovedLine(now.current.online)),
      }),
    [],
  );
  const sync = useCallback(() => setHeld(hold.held()), [hold]);
  const remove = useCallback(
    (block: string) => {
      hold.hold(block);
      sync();
    },
    [hold, sync],
  );
  const undo = useCallback(() => {
    hold.undo();
    sync();
  }, [hold, sync]);
  const flush = useCallback(() => {
    hold.flush();
    sync();
  }, [hold, sync]);
  const holding = useCallback(() => hold.held() !== null, [hold]);
  // Leaving the note sends what is held.
  useEffect(() => () => hold.flush(), [hold]);

  /** Each video or lesson is marked once a visit; one not in her list answers 404, which changes nothing. */
  const marked = useRef(new Set<string>());
  const done = useCallback(
    (block: string) => {
      if (!LISTEN_ON || marked.current.has(block)) return;
      marked.current.add(block);
      now.current.client.watchLater.watched({ slug: now.current.slug, blockId: block }).then(
        () => setItems((all) => withoutItem(all, block)),
        // Not in her list (404) stays marked; a failure of the network is tried at the next end.
        (e: unknown) => void (e instanceof ApiCallError && e.status < 500 ? undefined : marked.current.delete(block)),
      );
    },
    [],
  );

  return { items: shownWaiting(items, held), again, remove, undo, flush, holding, done };
}
