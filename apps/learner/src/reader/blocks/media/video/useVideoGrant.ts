import type { VideoGrant } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../../../../session/context';
import { isNetworkError } from '../../../../states/failure';
import { linkFresh } from './videoTime';

/**
 * Why a video cannot play now: no network (board "Reader with media offline": it plays when you're online), its host
 * is still preparing it, the server wants a newer app for it (a YouTube part to an app that does not know parts), or
 * anything else (Try again).
 */
export type GrantProblem = 'offline' | 'preparing' | 'update' | 'failed';

export interface VideoGrantState {
  grant: VideoGrant | null;
  problem: GrantProblem | null;
  /** A grant is being asked for (the doctor tapped play): the poster shows that it is loading (board ClipStates "Loading"). */
  asking: boolean;
  /** The grant to play with: the one in hand while its stream link has a minute left, else a new one (null: see `problem`). */
  fresh: () => Promise<VideoGrant | null>;
  /** The player could not use the grant (an expired link, a stream error): the next play asks for a new one. */
  drop: () => void;
  /** Playing failed for good: the poster says so, with Try again. */
  fail: () => void;
}

/**
 * The play grant for a video in this note (R1-30). Asked only when the doctor plays (the poster has its own call), so
 * opening a note is never logged as watching; asked again when its signed stream link has run down. It says it knows
 * parts (`parts: true`, R1-159): a YouTube part's times are mapped by the player with `hostRange`.
 */
export function useVideoGrant(topic: string, id: string): VideoGrantState {
  const { client } = useSession();
  const [grant, setGrant] = useState<VideoGrant | null>(null);
  const [problem, setProblem] = useState<GrantProblem | null>(null);
  const [asking, setAsking] = useState(false);
  const latest = useRef<VideoGrant | null>(null);

  const fresh = useCallback(async (): Promise<VideoGrant | null> => {
    const g = latest.current;
    if (g && linkFresh(g.play.kind === 'youtube' ? null : g.play.expiresAt, Date.now())) return g;
    setAsking(true);
    try {
      const next = await client.media.playVideo({ topic, id }, { parts: true });
      latest.current = next;
      setGrant(next);
      setProblem(null);
      return next;
    } catch (e) {
      setProblem(isNetworkError(e) ? 'offline' : problemOf(e instanceof ApiCallError ? e.code : null));
      return null;
    } finally {
      setAsking(false);
    }
  }, [client, topic, id]);
  const drop = useCallback(() => {
    latest.current = null;
  }, []);
  const fail = useCallback(() => setProblem('failed'), []);
  return { grant, problem, asking, fresh, drop, fail };
}

const problemOf = (code: string | null): GrantProblem => (code === 'VIDEO_NOT_READY' ? 'preparing' : code === 'VIDEO_NEEDS_UPDATE' ? 'update' : 'failed');
