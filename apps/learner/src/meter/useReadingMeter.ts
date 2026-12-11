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
 */
export function useReadingMeter(slug: string, initial: TopicMeter | null, currentBlock: () => string | null) {
  const { client } = useSession();
  const [meter, setMeter] = useState<TopicMeter | null>(initial);
  const state = useRef(initial?.state ?? null);
  const movedAt = useRef(Date.now());
  const seconds = useRef(0);
  const pending = useRef<{ beatId: string; seconds: number } | null>(null);
  const sending = useRef(false);
  const block = useRef(currentBlock);
  block.current = currentBlock;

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
      state.current = r.meter.state;
      setMeter(r.meter);
    } catch {
      // Kept with its id: the next tick sends it again, and the server counts it once.
    } finally {
      sending.current = false;
    }
  }, [client, slug]);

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

  /** The doctor scrolled, tapped or answered: they are reading. */
  const moved = useCallback(() => {
    movedAt.current = Date.now();
  }, []);

  return { meter, moved };
}
