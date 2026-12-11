import type { TopicLearningState, TopicMeter, TopicRead } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { network } from '../network/status';
import { useWhenBackOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { type LoadFailure, loadFailureOf } from '../states/failure';

export type { LoadFailure };

export interface TopicData {
  topic: TopicRead;
  state: TopicLearningState;
  /** The doctor's segment, for the depth they read at; null if it could not be read (every block shows). */
  segment: string | null;
  /** The meter for this topic as the server sees it at open; null if it could not be read (the server still decides). */
  meter: TopicMeter | null;
}

type Load = { state: 'loading' } | { state: 'failed'; failure: LoadFailure } | { state: 'ready'; data: TopicData };

/**
 * The note, the doctor's place and answers in it, and their depth, loaded together. A load that failed offline tries
 * again by itself when the network is back (board "States").
 */
export function useTopicData(slug: string) {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setLoad({ state: 'loading' });
    Promise.all([
      client.content.topic({ slug }),
      client.learning.topicState({ slug }),
      client.path.getProfile().then((r) => r.profile?.segment ?? null).catch(() => null),
      client.billing.topicMeter({ slug }).then((r) => r.meter).catch(() => null),
    ])
      .then(([topic, state, segment, meter]) => live && setLoad({ state: 'ready', data: { topic, state, segment, meter } }))
      .catch((e: unknown) => live && setLoad({ state: 'failed', failure: loadFailureOf(e, network.online()) }));
    return () => {
      live = false;
    };
  }, [client, slug, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useWhenBackOnline(retry, load.state === 'failed' && load.failure.kind === 'offline');
  return { load, retry };
}
