import type { ListeningResume } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { isMeterLimit } from '../../meter/model';
import { useSession } from '../../session/context';
import type { ListenEngine, ListenState } from './engine';
import { isNoteEnd, placeDue, type PlaceNow } from './resume';

/**
 * Where listening is, kept on the server (R1-162; R1-25 P5, server plan §6): `PUT …/listen-place` on pause, stop, every
 * section end, the app going to the background and about every 30 s, with `finished` on the note's last sentence (the
 * server keeps it only when it is). A 402 is the limit (the reader's own handling); any other failure is let go: the
 * next save carries the place. "Resume listening from <section>" reads the stored place (`TopicLearningState.listening`),
 * read again when the note is (a new version; review L5).
 *
 * Nothing is saved before the first sentence has played (UX U8: the server charges a day's first save from the day's
 * start): the place Listen starts at is taken as sent. In the last free minutes (`eager`) the place is saved at every
 * block, so the server's reach keeps up with the voice and the stop never lands behind it (review M5).
 */
export function useListenPlace(slug: string, version: number, engine: ListenEngine, state: ListenState, stored: ListeningResume | null, onLimit: () => void, eager: () => boolean) {
  const { client } = useSession();
  const sent = useRef<{ place: PlaceNow; at: number; block: string } | null>(null);
  const last = useRef<PlaceNow | null>(null);
  const lastBlock = useRef('');
  const [resume, setResume] = useState(stored);
  useEffect(() => setResume(stored), [stored, version]);

  const put = useCallback(
    (place: PlaceNow, finished = false) => {
      sent.current = { place, at: Date.now(), block: lastBlock.current };
      const now = new Date().toISOString();
      void client.learning.putListenPlace({ slug }, { ...place, at: now, sentAt: now, ...(finished ? { finished } : {}) }).catch((e: unknown) => {
        if (isMeterLimit(e)) onLimit();
      });
    },
    [client, slug, onLimit],
  );

  /** The line moved to a sentence in `block` the doctor may hear: saved at a section's change and about every 30 s. */
  const moved = useCallback(
    (block: string) => {
      const place = engine.place();
      if (!place) return;
      last.current = place;
      lastBlock.current = block;
      // Listen's first sentence: taken as sent, so the first save goes only once it has played (U8).
      if (!sent.current) return void (sent.current = { place, at: Date.now(), block });
      if (placeDue(sent.current.place, place, Date.now() - sent.current.at) || (eager() && sent.current.block !== block)) put(place);
    },
    [engine, put, eager],
  );

  /** The note's last section ended: `finished` with its last sentence. */
  const ended = useCallback(() => {
    const place = engine.place();
    if (place) put(place, isNoteEnd(engine.manifest(), place.voice, place));
    setResume(null);
  }, [engine, put]);

  // Paused or stopped: where it is now (the last sentence heard).
  const { phase } = state;
  useEffect(() => {
    if ((phase === 'paused' || phase === 'off') && last.current && !samePlace(last.current, sent.current?.place)) put(last.current);
    // Stopped: the next Listen starts afresh (its first sentence again taken as sent).
    if (phase === 'off') {
      sent.current = null;
      last.current = null;
    }
  }, [phase, put]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s !== 'active' && last.current && !samePlace(last.current, sent.current?.place) && put(last.current));
    return () => sub.remove();
  }, [put]);

  return {
    moved,
    ended,
    /** The stored place to offer at the note's top, until Listen starts here or the doctor puts it away. */
    resume,
    dismiss: () => setResume(null),
  };
}

/** The same place by section and sentence (not by identity: the end's save and the stop's are one; review L4). */
const samePlace = (a: PlaceNow, b: PlaceNow | undefined): boolean => !!b && a.sectionId === b.sectionId && a.sentenceId === b.sentenceId;
