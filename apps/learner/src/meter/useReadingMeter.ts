import { MAX_BEAT_SECONDS, type TopicMeter } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { newAttemptId } from '../reader/model';
import { useSession } from '../session/context';

/** A beat goes after this much active reading. */
const BEAT_SECONDS = 30;
/** Reading counts only while the doctor moved the note this recently (a phone left open on a page counts nothing). */
const IDLE_MS = 2 * 60_000;

const inFront = (): boolean =>
  Platform.OS === 'web' && typeof document !== 'undefined' ? document.visibilityState === 'visible' : AppState.currentState === 'active';

/**
 * The reader's side of the meter (spine step 12). While the note is in front of the doctor and they moved it in the
 * last two minutes, it counts seconds and sends a beat every 30 (with its own id, kept until the server has it, so a
 * retry counts once). The server clamps, counts, decides the state and answers with the meter; the reader only shows
 * it. No beats for the taster, with a plan, or at the limit. Offline, seconds wait (up to a minute) for the next send.
 * The server also charges position saves and answers against the same clock, so blocking beats gains nothing.
 */
export function useReadingMeter(slug: string, initial: TopicMeter | null, currentBlock: () => string | null, beforeLimit: () => Promise<void>) {
  const { client } = useSession();
  const [meter, setMeter] = useState<TopicMeter | null>(initial);
  const state = useRef(initial?.state ?? null);
  const movedAt = useRef(Date.now());
  const seconds = useRef(0);
  const pending = useRef<{ beatId: string; seconds: number } | null>(null);
  const sending = useRef(false);
  const block = useRef(currentBlock);
  block.current = currentBlock;
  const atLimit = useRef(beforeLimit);
  atLimit.current = beforeLimit;

  /** Shows a meter from the server. Crossing into the limit, the place on the reading line is saved first. */
  const apply = useCallback(async (next: TopicMeter) => {
    if (next.state === 'limit' && state.current !== 'limit') await atLimit.current().catch(() => undefined);
    state.current = next.state;
    setMeter(next);
  }, []);

  /** Reads the meter again (a new reading day at 6 am, the app back in front, a refusal from the server). */
  const refresh = useCallback(async () => {
    try {
      await apply((await client.billing.topicMeter({ slug })).meter);
    } catch {
      // Kept as it was; the next refresh or beat corrects it.
    }
  }, [apply, client, slug]);

  const send = useCallback(async () => {
    const at = block.current();
    if (sending.current || !at) return;
    if (!pending.current) {
      const s = Math.min(MAX_BEAT_SECONDS, seconds.current);
      if (s < 1) return;
      pending.current = { beatId: newAttemptId(), seconds: s };
      seconds.current -= s;
    }
    sending.current = true;
    try {
      const r = await client.billing.beat({ ...pending.current, topicSlug: slug, blockId: at });
      pending.current = null;
      await apply(r.meter);
    } catch {
      // Kept with its id: the next tick sends it again, and the server counts it once.
    } finally {
      sending.current = false;
    }
  }, [apply, client, slug]);

  useEffect(() => {
    const tick = setInterval(() => {
      const s = state.current;
      if (s === 'exempt' || s === 'unlimited' || s === 'limit') return;
      if (!inFront() || Date.now() - movedAt.current > IDLE_MS) return;
      seconds.current = Math.min(MAX_BEAT_SECONDS, seconds.current + 1);
      if (seconds.current >= BEAT_SECONDS || pending.current) void send();
    }, 1000);
    return () => clearInterval(tick);
  }, [send]);

  // Leaving sends what was read since the last beat.
  useEffect(() => () => void send(), [send]);

  // At the limit, free time comes back at `resetsAt` (6 am in the doctor's zone): read the meter again then, and
  // whenever the app or tab comes back to the front, so the reader leaves the limit without a reload.
  const resetsAt = meter?.state === 'limit' ? meter.resetsAt : null;
  useEffect(() => {
    if (!resetsAt) return;
    const wait = Math.min(2_147_000_000, Math.max(0, new Date(resetsAt).getTime() - Date.now() + 1000));
    const timer = setTimeout(() => void refresh(), wait);
    return () => clearTimeout(timer);
  }, [resetsAt, refresh]);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const onShown = () => document.visibilityState === 'visible' && void refresh();
      document.addEventListener('visibilitychange', onShown);
      return () => document.removeEventListener('visibilitychange', onShown);
    }
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void refresh());
    return () => sub.remove();
  }, [refresh]);

  /** The doctor scrolled, tapped or answered: they are reading. */
  const moved = useCallback(() => {
    movedAt.current = Date.now();
  }, []);

  return { meter, moved, refresh };
}
