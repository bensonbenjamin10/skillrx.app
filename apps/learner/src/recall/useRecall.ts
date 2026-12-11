import type { RecallRating, TodayTopic } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { network } from '../network/status';
import { useOnline, useWhenBackOnline } from '../network/useOnline';
import { newAttemptId } from '../reader/model';
import { useSession } from '../session/context';
import { type LoadFailure, loadFailureOf } from '../states/failure';
import { deviceTimeZone } from '../first-win/reminder';
import { applyKept, rate as rateRun, reveal as revealRun, sessionIsToday, setAside as setAsideRun, settle, startRun, takeBack as takeBackRun, unrecorded, type RecallRun } from './model';
import { openRecall, ratingsFor } from './sync';

export type RecallLoad = { state: 'loading' } | { state: 'failed'; failure: LoadFailure } | { state: 'ready'; run: RecallRun };

/**
 * What the done screen offers next: today's topic when it is still to read, how many cards the doctor has, and whether
 * today's free reading is used up (then the topic is not offered: it would open on a used-up note).
 */
export interface After {
  next: TodayTopic | null;
  cardsInAll: number | null;
  atLimit: boolean;
}

/**
 * When a rating that got no answer while online is sent again (fix 9): after 5 s, then 15 s, 30 s and every minute.
 * The doctor never waits for it: the next card is already on screen. Offline, the line waits for the network instead.
 */
export const RESEND_MS = [5_000, 15_000, 30_000, 60_000] as const;

/** Whether the session is still today's, on this device's clock and zone (a late session puts no card back). */
export const isToday = (r: RecallRun): boolean => sessionIsToday(r, new Date(), deviceTimeZone());

/**
 * Today's recall on this screen: the session (the one Today's Start loaded, else read now, after any ratings waiting on
 * the device are sent), each rating given at once and sent in order through the doctor's line of ratings, the server's
 * answer correcting whether a forgotten card comes back, and how many ratings are waiting to sync. Offline, ratings are
 * kept on the device and sent by themselves when the device is back (board "States").
 */
export function useRecall() {
  const { client, doctor } = useSession();
  const doctorId = doctor?.id ?? '';
  const [load, setLoad] = useState<RecallLoad>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [waiting, setWaiting] = useState(0);
  const [after, setAfter] = useState<After>({ next: null, cardsInAll: null, atLimit: false });
  const [stalls, setStalls] = useState(0);
  const online = useOnline();
  const line = ratingsFor(client, doctorId);

  useEffect(() => {
    let live = true;
    openRecall(client, doctorId)
      .then((t) => {
        const run = startRun(t);
        if (live) setLoad({ state: 'ready', run: applyKept(run, line.queue.items(), isToday(run)) });
      })
      .catch((e: unknown) => live && setLoad({ state: 'failed', failure: loadFailureOf(e, network.online()) }));
    // For the done screen, read while the doctor rates: nothing waits on these, and a failure just leaves them out.
    void client.path.today().then((r) => live && setAfter((a) => ({ ...a, next: r.today?.status === 'ready' ? (r.today.session?.topic ?? null) : null }))).catch(() => undefined);
    void client.recall.cardCount().then((c) => live && setAfter((a) => ({ ...a, cardsInAll: c.total }))).catch(() => undefined);
    void client.billing.meter().then((m) => live && setAfter((a) => ({ ...a, atLimit: m.meter.state === 'limit' }))).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, doctorId, attempt, line]);

  // The server's answers: a forgotten card's second ask is put right; the count of ratings waiting follows the line.
  useEffect(() => {
    const onSettled: Parameters<typeof line.listeners.add>[0] = (k, o) => {
      if (o.kind === 'done') setLoad((l) => (l.state === 'ready' ? { ...l, run: settle(l.run, k.answerId, o.r.again) } : l));
      // Refused for good: if its card was set aside meanwhile, the rating was never recorded and leaves the counts.
      if (o.kind === 'gone') setLoad((l) => (l.state === 'ready' ? { ...l, run: unrecorded(l.run, k.answerId) } : l));
      // No answer: the line stopped at this rating; it is sent again on a timer (below) or when the network is back.
      if (o.kind === 'waiting') setStalls((n) => n + 1);
    };
    const onCount = (n: number) => setWaiting(n);
    line.listeners.add(onSettled);
    line.counters.add(onCount);
    setWaiting(line.queue.waiting());
    return () => {
      line.listeners.delete(onSettled);
      line.counters.delete(onCount);
    };
  }, [line]);

  const runNow = useRef<RecallRun | null>(null);
  runNow.current = load.state === 'ready' ? load.run : null;

  const reveal = useCallback(() => setLoad((l) => (l.state === 'ready' ? { ...l, run: revealRun(l.run) } : l)), []);

  const rate = useCallback(
    (rating: RecallRating) => {
      const run = runNow.current;
      const card = run?.queue[0];
      if (!run || !card || !run.revealed || !run.sessionId) return;
      const answerId = newAttemptId();
      const next = rateRun(run, rating, answerId, isToday(run));
      runNow.current = next;
      setLoad({ state: 'ready', run: next });
      void line.queue.add({ sessionId: run.sessionId, cardId: card.id, rating, answerId });
    },
    [line],
  );

  /** The card leaves the session and its counts at once (the server is told by the caller); `takeBack` undoes it. */
  const setAside = useCallback((cardId: string) => setLoad((l) => (l.state === 'ready' ? { ...l, run: setAsideRun(l.run, cardId) } : l)), []);
  const takeBack = useCallback((cardId: string) => setLoad((l) => (l.state === 'ready' ? { ...l, run: takeBackRun(l.run, cardId) } : l)), []);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  // A rating that got no answer while online (a 5xx, a timeout) is sent again by itself, sooner first; never blocking.
  const resends = useRef(0);
  useEffect(() => {
    if (!waiting) resends.current = 0;
    if (!waiting || !online) return;
    const id = setTimeout(() => {
      resends.current += 1;
      void line.queue.pump();
    }, RESEND_MS[Math.min(resends.current, RESEND_MS.length - 1)]);
    return () => clearTimeout(id);
  }, [waiting, online, stalls, line]);

  // Back online: ratings waiting on the device are sent; a recall that failed to load loads again.
  useWhenBackOnline(() => void line.queue.pump(), waiting > 0);
  useWhenBackOnline(retry, load.state === 'failed');

  /** Sends the ratings waiting on the device now (the done screen's Try again). */
  const resend = useCallback(() => void line.queue.pump(), [line]);

  return { load, waiting, after, reveal, rate, setAside, takeBack, retry, resend };
}
