import type { Block } from '@skillrx/contracts';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { InkLine } from '../engine';
import { joinWaiting, leftQueue, NO_WAITING, waitingInk, withWaiting, type WaitingInk } from './lines';
import { EMPTY_QUEUE } from './queue';
import type { InkSaver } from './saver';

const unsubscribed = () => () => {};
const emptyQueue = () => EMPTY_QUEUE;

/**
 * Her saved ink with the changes to this note that wait on the device (R1-168): left offline, before a restart, or a
 * Delete made offline. They show as they will once taken. One taken since stays shown (`held`) until the list has been
 * read again with it, so nothing blinks: when the line is idle and something held has left the queue, the list is read
 * again (`reload`), and `loaded` (a count of lists that came in) lets go of what that list now holds. The open note's
 * own pen changes are drawn by its store (`pen`: their ids), never from here, and never cause a reload.
 */
export function useWaitingInk(saver: InkSaver | null, slug: string, version: number, every: readonly Block[], loaded: number, reload: () => void) {
  const [pen] = useState(() => new Set<string>());
  const queue = useSyncExternalStore(saver?.subscribe ?? unsubscribed, saver?.queue ?? emptyQueue);
  const idle = useSyncExternalStore(saver?.subscribe ?? unsubscribed, () => saver?.state() === 'idle');
  const now = useMemo(() => waitingInk(queue, slug, version, every, pen), [queue, slug, version, every, pen]);
  const [held, setHeld] = useState<WaitingInk>(NO_WAITING);
  useEffect(() => setHeld((h) => joinWaiting(h, now)), [now]);
  // A list read since shows what was taken: only what still waits is held.
  const latest = useRef(now);
  latest.current = now;
  useEffect(() => {
    if (loaded) setHeld(latest.current);
  }, [loaded]);
  const stale = idle && leftQueue(held, now);
  useEffect(() => {
    if (stale) reload();
  }, [stale, reload]);
  const merge = useMemo(() => (saved: readonly InkLine[] | null) => withWaiting(saved, joinWaiting(held, now)), [held, now]);
  return { merge, pen };
}
