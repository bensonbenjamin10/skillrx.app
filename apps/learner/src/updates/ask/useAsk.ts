import { ApiCallError } from '@skillrx/api-client';
import type { AskUpdateResponse } from '@skillrx/contracts';
import { useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { newId } from '../newId';
import { askFailed } from './failed';

/**
 * Asking about an update: Rx first, from the update's own words; then, if the doctor is still stuck, a reviewing
 * doctor. A question sent again after a lost reply keeps its id, so it counts once.
 */
export function useAsk(slug: string, onSent: () => void) {
  const { client } = useSession();
  const [words, setWords] = useState('');
  const [busy, setBusy] = useState<'rx' | 'doctor' | null>(null);
  const [answer, setAnswer] = useState<(AskUpdateResponse & { to: string }) | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const ids = useRef<Record<string, string>>({});
  const question = words.trim();
  const idOf = (to: 'rx' | 'doctor') => (ids.current[`${to}:${question}`] ??= newId());

  const run = async (to: 'rx' | 'doctor', send: () => Promise<void>) => {
    if (busy) return;
    setBusy(to);
    setProblem(null);
    try {
      await send();
    } catch (e) {
      setProblem(askFailed(e, to));
    } finally {
      setBusy(null);
    }
  };
  const ask = () =>
    run('rx', async () => {
      const post = () => client.updates.ask({ slug }, { id: idOf('rx'), question });
      const reply = await post().catch((e: unknown) => {
        // Counted long ago, its answer lost on the way: the words are a new ask now.
        if (!(e instanceof ApiCallError) || e.code !== 'CONFLICT') throw e;
        delete ids.current[`rx:${question}`];
        return post();
      });
      // The same words asked again are a new ask.
      delete ids.current[`rx:${question}`];
      setAnswer({ ...reply, to: question });
    });
  const send = () =>
    run('doctor', async () => {
      await client.updates.question({ slug }, { id: idOf('doctor'), words: question });
      // The next question starts from an empty page.
      setWords('');
      setAnswer(null);
      ids.current = {};
      onSent();
    });
  return { words, setWords, question, busy, answer, problem, ask, send };
}
