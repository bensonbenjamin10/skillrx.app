import type { CompletionResponse } from '@skillrx/contracts';
import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { rememberCompletion } from '../first-win/completion';
import { skipSplash } from '../open/scene/moods';
import { meetTitles } from '../open/useTitleFocus';
import { finishedNote } from '../today/page/landed';
import { useSession } from '../session/context';

export type FinishState = { state: 'idle' } | { state: 'sending' } | { state: 'failed'; offline: boolean } | { state: 'done'; result: CompletionResponse };

/** What a failed Finish says on Listen's end card (review M6). */
export const finishFailedLine = (offline: boolean): string =>
  offline
    ? 'Couldn’t reach SkillRx to mark this topic done. Check your connection and try again. Nothing you’ve done is lost.'
    : 'Couldn’t mark this topic done. Your place and answers are saved.';

/**
 * Out of the note: to the first win after the doctor's first finish ever (spine step 9), otherwise to Today, where a note
 * finished in this sitting (`finished`) lands in the week (ADR-0045).
 */
export function leaveNote(slug: string, first: boolean, finished = false): void {
  if (finished && !first) finishedNote(slug);
  if (router.canDismiss()) router.dismissAll();
  if (first) {
    skipSplash();
    meetTitles();
    router.replace({ pathname: '/first-win', params: { slug } });
  } else router.replace('/today');
}

/**
 * The finish at the end of the note (spine steps 8 → 9 → 10). `record` saves the doctor's place at the note's end
 * (`saveEnd`; the server finishes only a note read to its end), then tells the server the doctor finished; she stays on
 * the note, whose end says so. A failed send is said there with a Try again; nothing is lost (the place is saved as they
 * read). `finishAndLeave` (Listen's Finish topic) records and then goes on. The reading time is sent only for a sitting
 * that began at the note's start (`timed`): the last sitting of a note read in pieces is not the note's reading time.
 */
export function useFinish(o: { slug: string; alreadyFinished: boolean; saveEnd: () => Promise<void>; timed: boolean; seconds: () => number }) {
  const { slug, alreadyFinished, saveEnd, timed, seconds } = o;
  const { client } = useSession();
  const [finish, setFinish] = useState<FinishState>({ state: 'idle' });
  /** The finish on its way or recorded: asked again, it is the same one. A failed one is asked anew. */
  const asked = useRef<Promise<CompletionResponse | null> | null>(null);

  const record = useCallback((): Promise<CompletionResponse | null> => {
    if (asked.current) return asked.current;
    const send = async () => {
      setFinish({ state: 'sending' });
      try {
        // In order: the place at the end must be stored before the finish that needs it.
        if (!alreadyFinished) await saveEnd();
        const result = await client.learning.completeTopic({ slug }, timed ? { readingSeconds: seconds() } : {});
        rememberCompletion(slug, result);
        setFinish({ state: 'done', result });
        return result;
      } catch (e) {
        const code = (e as { code?: string }).code;
        asked.current = null;
        setFinish({ state: 'failed', offline: code === 'NETWORK' || code === 'TIMEOUT' });
        return null;
      }
    };
    asked.current = send();
    return asked.current;
  }, [client, slug, seconds, alreadyFinished, saveEnd, timed]);

  const finishAndLeave = useCallback(async () => {
    const r = await record();
    // The first win follows only the finish that recorded the doctor's first topic, never a repeat or a re-read.
    if (r) leaveNote(slug, r.firstFinish, !alreadyFinished);
  }, [record, slug, alreadyFinished]);

  /** The finish as the server counts it now (a check answered after it). A failure keeps the count shown. */
  const recount = useCallback(async () => {
    const r = await client.learning.topicSummary({ slug }).catch(() => null);
    if (r) setFinish((f) => (f.state === 'done' ? { ...f, result: { ...f.result, summary: r.summary } } : f));
  }, [client, slug]);

  return { finish, record, recount, finishAndLeave };
}
