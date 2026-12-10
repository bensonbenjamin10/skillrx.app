import type { TopicSummary } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { onboardingError } from '../onboarding/errors';
import { useSession } from '../session/context';
import { recalledCompletion } from './completion';
import { useSaveReminder } from './useSaveReminder';

type Load =
  | { state: 'loading' }
  | { state: 'failed'; message: string }
  /** The topic is not finished: there is no win to show, and the screen goes to Today. */
  | { state: 'notFinished' }
  | { state: 'ready'; summary: TopicSummary; name: string | null };

/**
 * The first win (spine step 9): what the doctor did in their first topic, from the server; then their reminder time,
 * saved to the server in their time zone, with notifications asked for only if they chose them. Opening this screen
 * never finishes anything: without the reader's answer (a reload) it reads the topic's summary.
 */
export function useFirstWin(slug: string) {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const reminder = useSaveReminder();

  useEffect(() => {
    let live = true;
    const remembered = recalledCompletion(slug);
    const win = remembered
      ? Promise.resolve({ completedAt: remembered.completedAt, summary: remembered.summary })
      : client.learning.topicSummary({ slug });
    Promise.all([win, client.identity.me()])
      .then(([w, me]) => live && setLoad(w.completedAt ? { state: 'ready', summary: w.summary, name: me.displayName } : { state: 'notFinished' }))
      .catch((e: unknown) => live && setLoad({ state: 'failed', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, slug, attempt]);

  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return { load, retry, ...reminder };
}
