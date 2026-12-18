import { ApiCallError } from '@skillrx/api-client';
import type { WatchLaterItem } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { LISTEN_ON } from '../listen/flag';
import { endList } from '../listen/media';
import { createWaitingHold, notRemovedLine, shownWaiting, withoutItem, type WaitingHold } from './waitingHold';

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
/** A watched call to try again at the next end: the network, the server, or the rate limit. */
const watchedAgain = (e: unknown) => !(e instanceof ApiCallError) || e.status >= 500 || e.status === 429;

export function useWaiting(slug: string, ids: readonly string[], open: boolean, onFail: (line: { lead: string; text: string }) => void) {
  const { client } = useSession();
  const online = useOnline();
  const [items, setItems] = useState<WatchLaterItem[]>([]);
  const [asked, setAsked] = useState(0);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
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

  const hold = useMemo(() => {
    const h: WaitingHold = createWaitingHold(
      (blockId) => now.current.client.watchLater.remove({ slug: now.current.slug, blockId }),
      { gone: (b) => setItems((all) => withoutItem(all, b)), back: () => now.current.onFail(notRemovedLine(now.current.online)) },
      () => setHidden(h.hidden()),
    );
    return h;
  }, []);
  const sync = useCallback(() => setHidden(hold.hidden()), [hold]);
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

  /**
   * Each video or lesson is marked once a visit, and only when it waits in her list (the list is read first, so one
   * not in it asks nothing more: review L2). A refusal stays marked; a failure of the network or the rate limit is
   * tried at the next end (L3).
   */
  const marked = useRef(new Set<string>());
  const done = useCallback(
    (block: string) => {
      if (!LISTEN_ON || marked.current.has(block)) return;
      marked.current.add(block);
      const { client: api, slug: note } = now.current;
      api.watchLater
        .list({ slug: note })
        .then((r) => (r.items.some((i) => i.blockId === block && i.state === 'waiting') ? api.watchLater.watched({ slug: note, blockId: block }).then(() => setItems((all) => withoutItem(all, block))) : undefined))
        .catch((e: unknown) => void (watchedAgain(e) ? marked.current.delete(block) : undefined));
    },
    [],
  );

  return { items: shownWaiting(items, hidden), again, remove, undo, flush, holding, done };
}
