import type { WatchLaterItem } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import { TOAST_MS } from '@skillrx/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { phraseClip } from './clips';
import type { ListenEngine } from './engine';
import { ADDED_LINE, FULL_LINE, endList, mediaCues, passedMedia, type MediaCue } from './media';
import type { Sayer } from './sayer';

const newId = (): string => {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    return (ch === 'x' ? r : (r % 4) + 8).toString(16);
  });
};

/** Rx's line in the player after an add: the words, and the add's Undo while it can be undone. */
export interface WatchCaption {
  line: string;
  undo: (() => void) | null;
}

/**
 * Watch later while listening (R1-163; R1-25 P6; board ListenMedia): a video or lesson the reading line goes past is
 * added through `PUT …/watch-later/:blockId` (`source: 'listen'`, the app's add id); once the server has it, the player
 * shows "Added to Watch later." with Undo and Rx says the phrase between the note's sentences when it is recorded. The
 * end of the note reads the note's list (`GET …/watch-later`). A failed add is let go (nothing is claimed); at the
 * limit Rx says why. Each video or lesson is acted on once a visit, so an Undo is never added back by going past again.
 */
export function useWatchLater(slug: string, engine: ListenEngine, sayer: Sayer, ids: readonly string[]) {
  const { client } = useSession();
  const from = useRef<string | null>(null);
  const order = useRef(ids);
  order.current = ids;
  const done = useRef(new Set<string>());
  const said = useRef(false);
  const [caption, setCaption] = useState<WatchCaption | null>(null);
  const [items, setItems] = useState<WatchLaterItem[]>([]);
  const pending = useRef(new Set<Promise<unknown>>());

  const speak = useCallback(() => {
    const now = engine.get();
    const clip = phraseClip(engine.manifest(), now.voice, 'watchLater');
    if (!clip || now.phase !== 'playing' || now.held || sayer.speaking()) return;
    engine.pause();
    said.current = true;
    void sayer.say(clip, now.rate).then(() => {
      const after = engine.get();
      if (said.current && after.phase === 'paused' && !after.held) engine.resume();
      said.current = false;
    });
  }, [engine, sayer]);

  const add = useCallback(
    (cue: MediaCue) => {
      const id = newId();
      const sent = client.watchLater.add({ slug, blockId: cue.block }, { id, source: 'listen' }).then(
        ({ item }) => {
          if (item.state !== 'waiting') return;
          const undo = () => {
            setCaption(null);
            void client.watchLater.undo({ slug, blockId: cue.block }, { id }).catch(() => {});
          };
          setCaption({ line: ADDED_LINE, undo });
          speak();
        },
        (e: unknown) => {
          if (e instanceof ApiCallError && e.code === 'WATCH_LATER_LIMIT') setCaption({ line: FULL_LINE, undo: null });
        },
      );
      pending.current.add(sent);
      void sent.finally(() => pending.current.delete(sent));
    },
    [client, slug, speak],
  );

  /** Passes `cues` forward from the line's last block to `to` (null: the note's end). */
  const pass = useCallback(
    (to: string | null) => {
      for (const cue of passedMedia(order.current, mediaCues(engine.manifest()), from.current, to, done.current)) {
        done.current.add(cue.block);
        add(cue);
      }
      if (to !== null) from.current = to;
    },
    [engine, add],
  );

  // Read once the adds still on their way are through, so the end card lists the last video passed too.
  const load = useCallback(() => {
    void Promise.allSettled([...pending.current])
      .then(() => client.watchLater.list({ slug }))
      .then(
      (r) => setItems(endList(r.items)),
      () => setItems([]),
    );
  }, [client, slug]);

  useEffect(() => {
    if (!caption) return;
    const timer = setTimeout(() => setCaption(null), caption.undo ? TOAST_MS.withAction : TOAST_MS.plain);
    return () => clearTimeout(timer);
  }, [caption]);

  return {
    /** The line is on a sentence of `block`. */
    line: (block: string) => pass(block),
    /** The note ended: what is left of it is passed, and the list is read for the end card. */
    ended: () => {
      pass(null);
      load();
    },
    /** Listen starts (again): the first line passes nothing. */
    reset: () => {
      from.current = null;
      setCaption(null);
    },
    /** The doctor paused while Rx said the phrase: the voice stays paused after it. */
    keepPaused: () => void (said.current = false),
    caption,
    items,
  };
}
