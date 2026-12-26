import { ApiCallError } from '@skillrx/api-client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { API_URL } from '../../api';
import { network } from '../../network/status';
import { useSession } from '../../session/context';
import { mediaPassStore } from '../blocks/media/usePicturePass';
import { createListenEngine, type ListenEngine } from './engine';
import { listenLine } from './line';
import type { TimedSentence } from './plan';
import { createAudioPlayer } from './player/audioPlayer';
import { yieldsFloor } from './player/floor';
import { createSayer, type Sayer } from './sayer';
import { useQuietWhenAway } from './useQuietWhenAway';
import { loadSpeedPref, saveSpeedPref } from '../prefs';

/** What a failed read of the manifest means: offline; nothing recorded yet (404 while the recorder works); or a fault. */
function failureOf(e: unknown): 'notReady' | 'offline' | 'failed' {
  if (!network.online()) return 'offline';
  if (e instanceof ApiCallError) {
    if (e.code === 'NETWORK' || e.code === 'TIMEOUT') return 'offline';
    if (e.status === 404) return 'notReady';
  }
  return 'failed';
}

export interface ListenCallbacks {
  /** The reading line moved to another sentence (null: Listen stopped). */
  onLine: (s: TimedSentence | null) => void;
  /** The player waits at a hold (a quick check, a case's reveal) in this block. */
  onHold: (block: string) => void;
  /** Whether the doctor has answered this question on screen. */
  answered: (questionId: string) => boolean;
  /** The last recorded section played to its end. */
  onEnd: () => void;
}

/**
 * Listen's engine for one open note (R1-161): the manifest from `GET /v1/topics/:slug/listen` (read again when the
 * note's `version` changes), each section's file by the doctor's media pass, the player port, the speed kept on the
 * device with the reader's other preferences. Returns the engine and its state; the
 * note draws again only when the state changes (playing, paused, a notice), never as the time runs.
 */
export function useListen(slug: string, version: number, cb: ListenCallbacks) {
  const { client, doctor } = useSession();
  const calls = useRef(cb);
  calls.current = cb;
  const [{ engine, sayer }] = useState<{ engine: ListenEngine; sayer: Sayer }>(() => {
    let last: string | null = null;
    const url = async (path: string, fresh: boolean) => {
      const passes = mediaPassStore(() => client.media.pass());
      // A refused file: its pass is let go, so the one retry asks for a new one (review L3).
      if (fresh && last) passes.drop(last);
      last = await passes.get(doctor?.id ?? '');
      return `${API_URL}${path}?p=${encodeURIComponent(last)}`;
    };
    const engine = createListenEngine({
      createPlayer: createAudioPlayer,
      manifest: () => client.listen.manifest({ slug }),
      url,
      failure: failureOf,
      onLine: (s) => {
        listenLine.set(s);
        calls.current.onLine(s);
      },
      onHold: (h) => calls.current.onHold(h.block),
      answered: (q) => calls.current.answered(q),
      onEnd: () => calls.current.onEnd(),
    });
    // Phrases and a check's own file play on a second player while the note's waits (R1-162).
    return { engine, sayer: createSayer(createAudioPlayer, (path) => url(path, false)) };
  });
  // A new version of the note (Ask Rx's "Ask again on the new note"): the old manifest's blocks are gone (review L2).
  const seen = useRef(version);
  useEffect(() => {
    if (seen.current === version) return;
    seen.current = version;
    engine.forget();
  }, [engine, version]);
  useEffect(() => {
    let live = true;
    void loadSpeedPref().then((r) => live && engine.setRate(r));
    const off = yieldsFloor(() => {
      if (engine.get().phase === 'playing') engine.pause();
    });
    return () => {
      live = false;
      off();
      engine.dispose();
      sayer.release();
      listenLine.set(null);
    };
  }, [engine, sayer]);
  useQuietWhenAway(engine, sayer);
  const state = useSyncExternalStore(engine.subscribe, engine.get, engine.get);
  const setRate = (r: number) => {
    engine.setRate(r);
    void saveSpeedPref(r);
  };
  return { engine, sayer, state, setRate };
}
