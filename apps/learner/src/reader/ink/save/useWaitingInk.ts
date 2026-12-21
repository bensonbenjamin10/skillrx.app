import type { Block } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { InkLine } from '../engine';
import { afterList, forgetErased, joinWaiting, leftQueue, NO_WAITING, waitingInk, withWaiting, type WaitingInk } from './lines';
import { EMPTY_QUEUE } from './queue';
import type { InkSaver } from './saver';

const unsubscribed = () => () => {};
const NO_HIDDEN: ReadonlySet<string> = new Set();
const emptyQueue = () => EMPTY_QUEUE;

/** A list that came in: the `n`th, asked for when `askedAt` of the note's sends had left the queue (`InkSaver.taken`). */
export interface InkListIn {
  n: number;
  askedAt: number;
}

/**
 * Her saved ink with the changes to this note that wait on the device (R1-168): left offline, before a restart, or a
 * Delete or Keep it made offline. They show as they will once taken. One taken since stays shown (`held`) until a list
 * asked for after it has come in, so nothing blinks and nothing vanishes (review M5: a list asked before a sync but
 * answered after it does not let go). When the line is idle and something held has left the queue, the list is read
 * again (`reload`). The open note's own pen changes are drawn by its store (`pen`: their ids), never from here, and
 * never cause a reload. `forget`: an erase undone on the device draws its strokes again at once (R1-177 review M1).
 */
export function useWaitingInk(saver: InkSaver | null, slug: string, version: number, every: readonly Block[], loaded: InkListIn, reload: () => void) {
  const [pen] = useState(() => new Set<string>());
  const queue = useSyncExternalStore(saver?.subscribe ?? unsubscribed, saver?.queue ?? emptyQueue);
  const idle = useSyncExternalStore(saver?.subscribe ?? unsubscribed, () => saver?.state() === 'idle');
  const now = useMemo(() => waitingInk(queue, slug, version, every, pen), [queue, slug, version, every, pen]);
  const [held, setHeld] = useState<WaitingInk>(NO_WAITING);
  useEffect(() => setHeld((h) => joinWaiting(h, now)), [now]);
  const latest = useRef({ now, idle, reload, saver, held });
  latest.current = { now, idle, reload, saver, held };
  useEffect(() => {
    if (!loaded.n) return;
    const l = latest.current;
    const r = afterList(l.held, l.now, loaded.askedAt, l.saver?.taken(slug) ?? 0);
    setHeld(r.held);
    // Asked too early, and the line is already idle (so `stale` will not change again): read it once more now.
    if (r.again && l.idle) l.reload();
  }, [loaded, slug]);
  const stale = idle && leftQueue(held, now);
  useEffect(() => {
    if (stale) reload();
  }, [stale, reload]);
  const merge = useMemo(() => (saved: readonly InkLine[] | null) => withWaiting(saved, joinWaiting(held, now)), [held, now]);
  // Highlights a waiting change hides (the lasso's Delete, review M6): one set while they stay the same.
  const hiddenKey = [...joinWaiting(held, now).hidden].sort().join(',');
  const hidden = useMemo<ReadonlySet<string>>(() => (hiddenKey ? new Set(hiddenKey.split(',')) : NO_HIDDEN), [hiddenKey]);
  const forget = useCallback((ids: readonly string[]) => setHeld((h) => forgetErased(h, ids)), []);
  return { merge, pen, hidden, forget };
}
