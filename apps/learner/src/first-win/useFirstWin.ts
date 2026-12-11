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
  /** `cards`: every card the doctor has (the first win's "cards made"); null when the count could not be read. */
  | { state: 'ready'; summary: TopicSummary; name: string | null; cards: number | null };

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
    // The card count is a bonus: a failure leaves the tile out rather than failing the win.
    const cards = client.recall.cardCount().then((c) => c.total, () => null);
    Promise.all([win, client.identity.me(), cards])
      .then(([w, me, n]) => live && setLoad(w.completedAt ? { state: 'ready', summary: w.summary, name: me.displayName, cards: n } : { state: 'notFinished' }))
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
