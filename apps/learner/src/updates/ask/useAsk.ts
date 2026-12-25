import { ApiCallError } from '@skillrx/api-client';
import type { AskUpdateResponse } from '@skillrx/contracts';
import { useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { newId } from '../newId';
import { askFailed } from './failed';

/**
 * Asking about an update: Rx first, which passes on what it cannot answer; or, if its answer did not help, a reviewing
 * doctor. A question sent again after a lost reply keeps its id, so it counts once.
 */
export function useAsk(slug: string, onSent: () => void, onPassedOn: () => void) {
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
      if (reply.passedOn) onPassedOn();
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
  /** Opened again after a question Rx had no answer to: an empty page, for the next one. */
  const startAgain = () => {
    if (answer?.state !== 'notInUpdate') return;
    setWords('');
    setAnswer(null);
  };
  return { startAgain, words, setWords, question, busy, answer, problem, ask, send };
}
