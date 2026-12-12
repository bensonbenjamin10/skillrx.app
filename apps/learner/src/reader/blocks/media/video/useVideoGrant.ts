import type { VideoGrant } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOnline, useWhenBackOnline } from '../../../../network/useOnline';
import { isNetworkError } from '../../../../states/failure';
import { useSession } from '../../../../session/context';
import { linkFresh } from './videoTime';

/**
 * Why a video cannot play now: no network (board "Reader with media offline": it plays when you're online), its host
 * is still preparing it, or anything else (Try again).
 */
export type GrantProblem = 'offline' | 'preparing' | 'failed';

export interface VideoGrantState {
  grant: VideoGrant | null;
  problem: GrantProblem | null;
  /** A grant whose stream link has a minute left: the one in hand, or a fresh one. */
  fresh: () => Promise<VideoGrant | null>;
  retry: () => void;
}

/**
 * The play grant for a video in this note (R1-30): asked once when the block is drawn, since it carries the poster, and
 * again before playing when a signed stream link has run down. Asked again when the device is back online.
 */
export function useVideoGrant(topic: string, id: string): VideoGrantState {
  const { client } = useSession();
  const online = useOnline();
  const [grant, setGrant] = useState<VideoGrant | null>(null);
  const [problem, setProblem] = useState<GrantProblem | null>(null);
  const [attempt, setAttempt] = useState(0);
  const latest = useRef<VideoGrant | null>(null);
  // Read when a call fails, so a change of network alone does not ask again (coming back online does, below).
  const onlineNow = useRef(online);
  onlineNow.current = online;

  const ask = useCallback(async (): Promise<VideoGrant | null> => {
    try {
      const g = await client.media.playVideo({ topic, id }, {});
      latest.current = g;
      setGrant(g);
      setProblem(null);
      return g;
    } catch (e) {
      setProblem(isNetworkError(e) && !onlineNow.current ? 'offline' : e instanceof ApiCallError && e.code === 'VIDEO_NOT_READY' ? 'preparing' : 'failed');
      return null;
    }
  }, [client, topic, id]);

  useEffect(() => {
    void ask();
  }, [ask, attempt]);
  useWhenBackOnline(() => setAttempt((n) => n + 1), problem === 'offline');

  const fresh = useCallback(async () => {
    const g = latest.current;
    if (g && linkFresh(g.play.kind === 'youtube' ? null : g.play.expiresAt, Date.now())) return g;
    return ask();
  }, [ask]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { grant, problem, fresh, retry };
}
