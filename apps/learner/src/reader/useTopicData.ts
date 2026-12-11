import { ApiCallError } from '@skillrx/api-client';
import type { TopicLearningState, TopicMeter, TopicRead } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../session/context';

export type LoadFailure = { kind: 'offline' } | { kind: 'notFound' } | { kind: 'other'; ref: string | null };

export interface TopicData {
  topic: TopicRead;
  state: TopicLearningState;
  /** The doctor's segment, for the depth they read at; null if it could not be read (every block shows). */
  segment: string | null;
  /** The meter for this topic as the server sees it at open; null if it could not be read (the server still decides). */
  meter: TopicMeter | null;
}

type Load = { state: 'loading' } | { state: 'failed'; failure: LoadFailure } | { state: 'ready'; data: TopicData };

export function failureOf(e: unknown): LoadFailure {
  if (e instanceof ApiCallError) {
    if (e.code === 'NETWORK' || e.code === 'TIMEOUT') return { kind: 'offline' };
    if (e.code === 'NOT_FOUND') return { kind: 'notFound' };
    return { kind: 'other', ref: e.traceId?.slice(0, 8) ?? null };
  }
  return { kind: 'other', ref: null };
}

/** The note, the doctor's place and answers in it, and their depth, loaded together. */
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
      .catch((e: unknown) => live && setLoad({ state: 'failed', failure: failureOf(e) }));
    return () => {
      live = false;
    };
  }, [client, slug, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { load, retry };
}
