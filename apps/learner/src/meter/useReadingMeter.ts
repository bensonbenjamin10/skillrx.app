import { MAX_BEAT_SECONDS, type TopicMeter } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { newAttemptId } from '../reader/model';
import { useSession } from '../session/context';
import { beatMode, meterTick } from './beat';

type Mode = 'read' | 'listen';

const inFront = (): boolean =>
  Platform.OS === 'web' && typeof document !== 'undefined' ? document.visibilityState === 'visible' : AppState.currentState === 'active';

/**
 * The reader's side of the meter (spine step 12). While the note is in front of the doctor and they moved it in the
 * last two minutes, it counts seconds and sends a beat every 30 (with its own id, kept until the server has it, so a
 * retry counts once). The server clamps, counts, decides the state and answers with the meter; the reader only shows
 * it. No beats for the taster, with a plan, or at the limit. Offline, seconds wait (up to a minute) for the next send.
 * The server also charges position saves and answers against the same clock, so blocking beats gains nothing.
 * While Listen plays (`listening` set to the block of the sentence being said), the beats are `listen` beats instead
 * (R1-25 P4, R1-162): counted by the wall clock (a hidden tab's throttled timers still count what played; review
 * M1), at that block, with no "moved lately" rule. A beat that failed is sent again on every tick (`meterTick`, H1).
 */
export function useReadingMeter(slug: string, initial: TopicMeter | null, currentBlock: () => string | null, beforeLimit: () => Promise<void>) {
  const { client } = useSession();
  const [meter, setMeter] = useState<TopicMeter | null>(initial);
  const state = useRef(initial?.state ?? null);
  const movedAt = useRef(Date.now());
  const seconds = useRef(0);
  const pending = useRef<{ beatId: string; seconds: number; mode: Mode; blockId: string | null } | null>(null);
  /** The seconds counted since the last beat are of this kind; a change of kind sends them first. */
  const kind = useRef<Mode>('read');
  const listenAt = useRef<string | null>(null);
  const lastTick = useRef(Date.now());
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

  /** Reads the meter again (a new reading day at 4 am, the app back in front, a refusal from the server). */
  const refresh = useCallback(async () => {
    try {
      await apply((await client.billing.topicMeter({ slug })).meter);
    } catch {
      // Kept as it was; the next refresh or beat corrects it.
    }
  }, [apply, client, slug]);

  const send = useCallback(async () => {
    if (sending.current) return;
    if (!pending.current) {
      const s = Math.floor(Math.min(MAX_BEAT_SECONDS, seconds.current));
      if (s < 1) return;
      const listen = kind.current === 'listen';
      pending.current = { beatId: newAttemptId(), seconds: s, mode: kind.current, blockId: listen ? listenAt.current : null };
      seconds.current -= s;
    }
    const { mode, blockId, beatId, seconds: s } = pending.current;
    const at = blockId ?? block.current();
    if (!at) return;
    sending.current = true;
    try {
      const r = await client.billing.beat({ beatId, seconds: s, topicSlug: slug, blockId: at, ...(mode === 'listen' ? { mode } : {}) });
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
      const now = Date.now();
      const mode = beatMode(state.current, listenAt.current !== null, inFront(), now - movedAt.current);
      const add = mode === 'listen' ? (now - lastTick.current) / 1000 : 1;
      lastTick.current = now;
      const next = meterTick({ kind: kind.current, seconds: seconds.current, pending: pending.current !== null }, mode, add, MAX_BEAT_SECONDS);
      kind.current = next.kind;
      seconds.current = next.seconds;
      if (next.send) void send();
    }, 1000);
    return () => clearInterval(tick);
  }, [send]);

  // Leaving sends what was read since the last beat.
  useEffect(() => () => void send(), [send]);

  // At the limit, free time comes back at `resetsAt` (4 am in the doctor's zone): read the meter again then, and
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

  /** Listen plays a sentence in `block` (null: it stopped or paused): seconds count as listening there. */
  const listening = useCallback((block: string | null) => {
    // Listening starts now: the clock counts from here, not from a tick before it (a pause is never counted).
    if (block !== null && listenAt.current === null) lastTick.current = Date.now();
    listenAt.current = block;
  }, []);

  return { meter, moved, refresh, listening };
}
