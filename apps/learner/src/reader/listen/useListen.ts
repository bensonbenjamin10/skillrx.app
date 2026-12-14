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
import { loadSpeed, saveSpeed } from './speedPref';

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
  /** The player stopped at a quick check in this block. */
  onCheck: (block: string) => void;
}

/**
 * Listen's engine for one open note (R1-161): the manifest from `GET /v1/topics/:slug/listen`, each section's file
 * by the doctor's media pass, the player port, the speed kept on the device. Returns the engine and its state; the
 * note draws again only when the state changes (playing, paused, a notice), never as the time runs.
 */
export function useListen(slug: string, cb: ListenCallbacks) {
  const { client, doctor } = useSession();
  const calls = useRef(cb);
  calls.current = cb;
  const [engine] = useState<ListenEngine>(() =>
    createListenEngine({
      createPlayer: createAudioPlayer,
      manifest: () => client.listen.manifest({ slug }),
      url: async (path) => {
        const pass = await mediaPassStore(() => client.media.pass()).get(doctor?.id ?? '');
        return `${API_URL}${path}?p=${encodeURIComponent(pass)}`;
      },
      failure: failureOf,
      onLine: (s) => {
        listenLine.set(s);
        calls.current.onLine(s);
      },
      onCheck: (block) => calls.current.onCheck(block),
    }),
  );
  useEffect(() => {
    let live = true;
    void loadSpeed().then((r) => live && engine.setRate(r));
    return () => {
      live = false;
      engine.dispose();
      listenLine.set(null);
    };
  }, [engine]);
  const state = useSyncExternalStore(engine.subscribe, engine.get, engine.get);
  const setRate = (r: number) => {
    engine.setRate(r);
    void saveSpeed(r);
  };
  return { engine, state, setRate };
}
