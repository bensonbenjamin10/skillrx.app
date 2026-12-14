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
 * next save carries the place. "Resume listening from <section>" reads the stored place (`TopicLearningState.listening`).
 */
export function useListenPlace(slug: string, engine: ListenEngine, state: ListenState, stored: ListeningResume | null, onLimit: () => void) {
  const { client } = useSession();
  const sent = useRef<{ place: PlaceNow; at: number } | null>(null);
  const last = useRef<PlaceNow | null>(null);
  const [resume, setResume] = useState(stored);

  const put = useCallback(
    (place: PlaceNow, finished = false) => {
      sent.current = { place, at: Date.now() };
      const now = new Date().toISOString();
      void client.learning.putListenPlace({ slug }, { ...place, at: now, sentAt: now, ...(finished ? { finished } : {}) }).catch((e: unknown) => {
        if (isMeterLimit(e)) onLimit();
      });
    },
    [client, slug, onLimit],
  );

  /** The line moved to a sentence the doctor may hear: saved at a section's change and about every 30 s. */
  const moved = useCallback(() => {
    const place = engine.place();
    if (!place) return;
    last.current = place;
    if (placeDue(sent.current?.place ?? null, place, Date.now() - (sent.current?.at ?? 0))) put(place);
  }, [engine, put]);

  /** The note's last section ended: `finished` with its last sentence. */
  const ended = useCallback(() => {
    const place = engine.place();
    if (place) put(place, isNoteEnd(engine.manifest(), place.voice, place));
    setResume(null);
  }, [engine, put]);

  // Paused or stopped: where it is now (the last sentence heard).
  const { phase } = state;
  useEffect(() => {
    if ((phase === 'paused' || phase === 'off') && last.current && last.current !== sent.current?.place) put(last.current);
  }, [phase, put]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s !== 'active' && last.current && put(last.current));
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
