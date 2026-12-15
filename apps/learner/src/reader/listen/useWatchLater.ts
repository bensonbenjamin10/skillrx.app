import type { WatchLaterItem } from '@skillrx/contracts';
import { TOAST_MS } from '@skillrx/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { phraseClip } from './clips';
import type { ListenEngine } from './engine';
import { ADDED_LINE, FULL_LINE, endList, mediaCues, passedMedia, type MediaCue } from './media';
import type { TimedSentence } from './plan';
import type { Sayer } from './sayer';
import { addFailure, addShown, dueAtStop, into, phraseNow, sendAgain, UNDO_FAILED_LINE, type OwedAdd } from './watchFlow';

/** A send on its way: the end card's read waits for it (L1). */
const keep = (pending: Set<Promise<unknown>>, p: Promise<unknown>) => {
  pending.add(p);
  void p.finally(() => pending.delete(p));
};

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

/** Whether the player shows Watch later's caption now (no check, verdict or warning has the bar), and plays. */
export interface CaptionRoom {
  shown: boolean;
  playing: boolean;
}

/**
 * Watch later while listening (R1-163; R1-25 P6; board ListenMedia): a video or lesson the reading line goes past, or
 * whose line has been said when the voice holds at a check or she stops (UX U2), is added through
 * `PUT …/watch-later/:blockId` (`source: 'listen'`, the app's add id). Only an add the server says put it in her list
 * (`added`, H1) shows "Added to Watch later." with Undo, and Rx says the phrase at the next sentence's start, the voice
 * then going back to that start (M3, U3). The caption waits while a check or verdict has the bar and stays while paused
 * (U2, L4). A failed add is sent again with its id at the next line, at a stop and at the end (M1); a failed Undo says
 * so and offers it again (M4). The end of the note reads the note's list (`GET …/watch-later`) once every add and Undo
 * is through (L1). Each video or lesson is acted on once a visit, so an Undo is never added back by going past again.
 */
export function useWatchLater(slug: string, engine: ListenEngine, sayer: Sayer, ids: readonly string[], room: CaptionRoom) {
  const { client } = useSession();
  const from = useRef<string | null>(null);
  const order = useRef(ids);
  order.current = ids;
  const done = useRef(new Set<string>());
  const owed = useRef(new Map<string, OwedAdd>());
  const flying = useRef(new Set<string>());
  const phrase = useRef(false);
  const said = useRef(false);
  const lastLine = useRef<string | null>(null);
  const [caption, setCaption] = useState<WatchCaption | null>(null);
  const [items, setItems] = useState<WatchLaterItem[]>([]);
  const pending = useRef(new Set<Promise<unknown>>());

  /** At a sentence's start: Rx says the phrase owed, then the voice goes back to that start and on. */
  const speak = useCallback(
    (s: TimedSentence) => {
      if (!phrase.current) return;
      phrase.current = false;
      const now = engine.get();
      const clip = phraseClip(engine.manifest(), now.voice, 'watchLater');
      if (!clip || !phraseNow(now, sayer.speaking())) return;
      engine.pause();
      const back = into(s, engine.at().ms);
      if (back > 0) engine.skipBy(-back);
      said.current = true;
      void sayer.say(clip, now.rate).then(() => {
        const after = engine.get();
        if (said.current && after.phase === 'paused' && !after.held) engine.resume();
        said.current = false;
      });
    },
    [engine, sayer],
  );

  const undo = useCallback(
    (cue: MediaCue, id: string) => {
      setCaption(null);
      const sent = client.watchLater.undo({ slug, blockId: cue.block }, { id }).then(
        () => {},
        () => setCaption({ line: UNDO_FAILED_LINE, undo: () => undo(cue, id) }),
      );
      keep(pending.current, sent);
    },
    [client, slug],
  );

  const send = useCallback(
    (cue: MediaCue, id: string) => {
      flying.current.add(cue.block);
      const sent = client.watchLater.add({ slug, blockId: cue.block }, { id, source: 'listen' }).then(
        (r) => {
          owed.current.delete(cue.block);
          if (!addShown(r)) return;
          setCaption({ line: ADDED_LINE, undo: () => undo(cue, id) });
          phrase.current = true;
        },
        (e: unknown) => {
          const f = addFailure(e);
          if (f === 'again') return void owed.current.set(cue.block, { cue, id });
          owed.current.delete(cue.block);
          if (f === 'full') setCaption({ line: FULL_LINE, undo: null });
        },
      );
      keep(pending.current, sent);
      void sent.finally(() => flying.current.delete(cue.block));
    },
    [client, slug, undo],
  );

  const resend = useCallback(() => {
    for (const o of sendAgain(owed.current, flying.current)) send(o.cue, o.id);
  }, [send]);
  const cues = useCallback(() => mediaCues(engine.manifest(), engine.tracks().map((t) => t.id)), [engine]);
  const addOnce = useCallback(
    (cue: MediaCue) => {
      done.current.add(cue.block);
      send(cue, newId());
    },
    [send],
  );

  /** Passes cues forward from the line's last block to `to` (null: the note's end). */
  const pass = useCallback(
    (to: string | null) => {
      for (const cue of passedMedia(order.current, cues(), from.current, to, done.current)) addOnce(cue);
      if (to !== null) from.current = to;
    },
    [cues, addOnce],
  );

  // Read once the adds and Undos still on their way are through, so the end card lists the last video passed too.
  const load = useCallback(() => {
    void Promise.allSettled([...pending.current])
      .then(() => client.watchLater.list({ slug }))
      .then(
        (r) => setItems(endList(r.items, order.current)),
        () => setItems([]),
      );
  }, [client, slug]);

  // The caption's time runs only while it shows and the voice plays (U2, L4).
  const { shown, playing } = room;
  useEffect(() => {
    if (!caption || !shown || !playing) return;
    const timer = setTimeout(() => setCaption(null), caption.undo ? TOAST_MS.withAction : TOAST_MS.plain);
    return () => clearTimeout(timer);
  }, [caption, shown, playing]);

  return {
    /** The line is on sentence `s` (null: the voice stopped there). */
    line: (s: TimedSentence | null) => {
      if (!s) {
        // Stopped: the video or lesson whose line was said is added, and what failed goes again (U2, M1).
        const due = dueAtStop(cues(), engine.tracks(), engine.at(), lastLine.current, done.current);
        if (due) addOnce(due);
        phrase.current = false;
        return resend();
      }
      lastLine.current = s.block;
      speak(s);
      pass(s.block);
      resend();
    },
    /** The voice holds at a check in `block`: a lesson or video just before it has been said, so it is added (U2). */
    held: (block: string) => pass(block),
    /** The note ended: what is left of it is passed, what failed goes again, and the list is read for the end card. */
    ended: () => {
      pass(null);
      resend();
      load();
    },
    /** Listen starts (again): the first line passes nothing. */
    reset: () => {
      from.current = null;
      lastLine.current = null;
      phrase.current = false;
      setCaption(null);
    },
    /** The doctor paused while Rx said the phrase: the voice stays paused after it. */
    keepPaused: () => void (said.current = false),
    caption,
    items,
  };
}
