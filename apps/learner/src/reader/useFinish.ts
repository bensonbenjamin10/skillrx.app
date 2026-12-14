import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { rememberCompletion } from '../first-win/completion';
import { useSession } from '../session/context';
import { useReadingClock } from './useReadingClock';

export type FinishState = { state: 'idle' } | { state: 'sending' } | { state: 'failed'; offline: boolean };

/** What a failed Finish says, at the note's end and on Listen's end card (review M6). */
export const finishFailedLine = (offline: boolean): string =>
  offline
    ? 'Couldn’t reach SkillRx to mark this topic done. Check your connection and try again. Nothing you’ve done is lost.'
    : 'Couldn’t mark this topic done. Your place and answers are saved.';

/**
 * Finish at the end of the note (spine steps 8 → 9 → 10): saves the doctor's place at the note's end (`saveEnd`; the
 * server finishes only a note read to its end), then tells the server the doctor finished, then goes to the first win
 * when the server says this was their first finish, otherwise back to Today. A failed send keeps the doctor on the
 * note with a Try again; nothing is lost (the place is saved as they read). The reading time is sent only for a sitting
 * that began at the note's start (`timed`): the last sitting of a note read in pieces is not the note's reading time.
 */
export function useFinish(slug: string, alreadyFinished: boolean, saveEnd: () => Promise<void>, timed: boolean) {
  const { client } = useSession();
  const seconds = useReadingClock();
  const [finish, setFinish] = useState<FinishState>({ state: 'idle' });

  const onFinish = useCallback(async () => {
    setFinish({ state: 'sending' });
    try {
      // In order: the place at the end must be stored before the finish that needs it.
      if (!alreadyFinished) await saveEnd();
      const r = await client.learning.completeTopic({ slug }, timed ? { readingSeconds: seconds() } : {});
      rememberCompletion(slug, r);
      if (router.canDismiss()) router.dismissAll();
      // The first win follows only the finish that recorded the doctor's first topic, never a repeat or a re-read.
      if (r.firstFinish) router.replace({ pathname: '/first-win', params: { slug } });
      else router.replace('/today');
    } catch (e) {
      const code = (e as { code?: string }).code;
      setFinish({ state: 'failed', offline: code === 'NETWORK' || code === 'TIMEOUT' });
    }
  }, [client, slug, seconds, alreadyFinished, saveEnd, timed]);

  return { finish, onFinish };
}
