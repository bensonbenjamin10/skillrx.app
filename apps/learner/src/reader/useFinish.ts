import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { rememberCompletion } from '../first-win/completion';
import { useSession } from '../session/context';
import { useReadingClock } from './useReadingClock';

export type FinishState = { state: 'idle' } | { state: 'sending' } | { state: 'failed'; offline: boolean };

/**
 * Finish at the end of the note (spine steps 8 → 9 → 10): tells the server the doctor finished, then goes to the first
 * win after the first topic they ever finish, otherwise back to Today. A failed send keeps the doctor on the note with
 * a Try again; nothing is lost (the place is saved as they read).
 */
export function useFinish(slug: string, alreadyFinished: boolean) {
  const { client } = useSession();
  const seconds = useReadingClock();
  const [finish, setFinish] = useState<FinishState>({ state: 'idle' });

  const onFinish = useCallback(async () => {
    setFinish({ state: 'sending' });
    try {
      const r = await client.learning.completeTopic({ slug }, { readingSeconds: seconds() });
      rememberCompletion(slug, r);
      if (router.canDismiss()) router.dismissAll();
      // The first win follows the finish that made it, never a re-read of the same topic.
      if (r.firstTopic && !alreadyFinished) router.replace({ pathname: '/first-win', params: { slug } });
      else router.replace('/today');
    } catch (e) {
      const code = (e as { code?: string }).code;
      setFinish({ state: 'failed', offline: code === 'NETWORK' || code === 'TIMEOUT' });
    }
  }, [client, slug, seconds, alreadyFinished]);

  return { finish, onFinish };
}
