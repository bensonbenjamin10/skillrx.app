import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { NoteToastLine } from '../../NoteToast';
import { createSignal, type PenStore, type Signal } from '../pen/store';
import { NOTE_FULL_LINE, NOT_SAVED_LINE, OFFLINE_LEAD, OFFLINE_LINE, saveLine } from './lines';
import { newSends, waitingFor, type Send } from './queue';
import type { SendOutcome } from './saver';
import { gatedStore } from './gate';
import { useInkSaver } from './useInkSaver';

const NONE: ReadonlySet<string> = new Set();
const unsubscribed = () => () => {};

export interface PenSaving {
  /** The note's store as the pen uses it: no stroke is added while the note is full (`gatedStore`). */
  store: PenStore;
  /** Strokes the server will not show: hidden where the ink is planned (`usePenLines`). */
  refused: Signal<ReadonlySet<string>>;
  /** "This note is full of ink…", "Couldn't save your last strokes." with Try again, or offline: shown by the reader with the pen's bar. */
  line: NoteToastLine | null;
  /**
   * What became of the send of change `id` at `step`: taken, dropped (refused), or kept on the device; null when it was
   * never handed to the saver. The lasso's Delete follows it for the marks it hid (R1-169 review L1, L2).
   */
  settled: (id: string, step: number) => Promise<SendOutcome | null>;
}

/**
 * Saving the open note's pen (R1-168): every change of its `PenStore` (a stroke, a sweep, an Undo, a Redo) goes to the
 * app's ink saver at its step, in order (`newSends`), and is sent at once or kept on the device. Opening the note and
 * closing the tools (Done) send what waits; leaving the note leaves the saver sending. `penSent` (the note's
 * `NoteInkSource`) learns each id, so the waiting ink is not drawn twice.
 */
export function usePenSaving(raw: PenStore, slug: string, open: boolean, penSent: Set<string> | undefined): PenSaving {
  const saver = useInkSaver();
  const store = useMemo(() => (saver ? gatedStore(raw, () => saver.full(slug)) : raw), [raw, saver, slug]);
  const [refused] = useState(() => createSignal(NONE));
  const known = useRef(new Map<string, number>());
  /** Each send that hides marks, by change and step, as handed to the saver: it answers for the very send it was given. */
  const handed = useRef(new Map<string, Send>());
  useEffect(() => {
    if (!saver) return;
    const hand = () => {
      for (const { send, body } of newSends(raw.get(), known.current)) {
        known.current.set(send.id, send.step);
        if (send.applied && body.hide?.length) handed.current.set(`${send.id}:${send.step}`, send);
        penSent?.add(send.id);
        saver.add(send, body);
        // Room again: an erase, or an Undo of strokes she added.
        if (send.applied ? body.erase : body.add) saver.roomMade(slug);
      }
    };
    hand();
    return raw.subscribe(hand);
  }, [raw, saver, slug, penSent]);
  // The note opened, or the tools closed (Done): send what waits, lifting a stop. Leaving the note does the same, and
  // the saver goes on sending after it.
  useEffect(() => {
    if (!open) void saver?.pump(true);
  }, [open, saver]);
  useEffect(() => () => void saver?.pump(true), [saver]);
  useEffect(() => {
    if (!saver) return;
    const follow = () => refused.set(saver.refused(slug));
    follow();
    return saver.subscribe(follow);
  }, [saver, slug, refused]);
  const said = useSyncExternalStore(saver?.subscribe ?? unsubscribed, () => (saver ? (saveLine(saver.state(), waitingFor(saver.queue(), slug), saver.full(slug), saver.stuck(slug))?.kind ?? '') : ''));
  const line = useMemo<NoteToastLine | null>(() => {
    if (said === 'full') return { kind: 'amber', text: NOTE_FULL_LINE, stays: true };
    if (said === 'offline') return { kind: 'amber', lead: OFFLINE_LEAD, text: OFFLINE_LINE, stays: true };
    if (said === 'failed') return { kind: 'amber', text: NOT_SAVED_LINE, stays: true, action: { label: 'Try again', onPress: () => void saver?.pump(true) } };
    return null;
  }, [said, saver]);
  const settled = useMemo(
    () => (id: string, step: number) => {
      const send = handed.current.get(`${id}:${step}`);
      handed.current.delete(`${id}:${step}`);
      return send && saver ? saver.outcome(send) : Promise.resolve(null);
    },
    [saver],
  );
  return { store, refused, line, settled };
}
