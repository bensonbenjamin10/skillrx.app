import { RX_QUESTION_MAX } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '../../../session/context';
import { newAttemptId } from '../../model';
import { createAskRunner, type AskClock } from '../askRunner';
import { parentOf, pending, settled, stopped, withTurn } from '../conversation';
import { canFollowUp, rowOf, searchThread, searchViewOf, type SearchThread } from './searchThread';

const CLOCK: AskClock = {
  now: () => Date.now(),
  later: (fn, ms) => {
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
  },
};

/**
 * Ask Rx from Search (D-76): `query` is the search's settled words. Nothing is asked until she taps the row
 * (`start`): that ask, of all her notes, is Search's short answer and the layer's first turn. A new search starts a
 * new thread and stops an ask still being read, so it does not count; leaving Search does the same. The server alone
 * answers, counts the day's answers and says when they are used.
 */
export function useSearchRx(query: string) {
  const { client } = useSession();
  const [kept, setThread] = useState<SearchThread>(() => searchThread(query));
  // Until the effect below has started the new search's thread, the old one is not shown under the new words.
  const thread = kept.query === query ? kept : searchThread(query);
  const [left, setLeft] = useState<number | null>(null);
  const now = useRef(thread);
  now.current = thread;
  const runner = useMemo(
    () =>
      createAskRunner({ ask: (body) => client.rxAsk.ask(body), get: (id) => client.rxAsk.get({ id }), cancel: (id) => client.rxAsk.cancel({ id }) }, CLOCK, (askId, o) => {
        setThread((c) => settled(c, askId, o));
        if (o.ask && o.ask.state !== 'reading') setLeft(o.ask.left);
        if (o.failure === 'limit') setLeft(0);
      }),
    [client],
  );
  useEffect(() => () => void runner.stop(), [runner]);
  useEffect(() => {
    runner.stop();
    setThread(searchThread(query));
  }, [query, runner]);
  // How many answers are left today: the day used, the row is not offered (board AskSearchTap, step 5).
  useEffect(() => {
    let live = true;
    client.rxAsk.today().then((r) => live && setLeft(r.left), () => undefined);
    return () => {
      live = false;
    };
  }, [client, query]);

  const send = useCallback(
    (c: SearchThread, question: string) => {
      const q = question.trim().slice(0, RX_QUESTION_MAX);
      if (q.length < 2 || runner.busy() || pending(c.turns[c.turns.length - 1])) return;
      const askId = newAttemptId();
      const parentId = parentOf(c.turns);
      setThread(withTurn(c, { askId, question: q, ask: null, failure: null, startedAt: Date.now() }));
      runner.start({ askId, question: q, ...(parentId ? { parentId } : {}) });
    },
    [runner],
  );

  /** The row's tap: Rx sums up the search. Again after it could not ("Tap to try again"); never once it answered. */
  const start = useCallback(() => {
    const c = now.current;
    const row = rowOf(c, left);
    if (row === 'ask' || row === 'failed') send(c, c.query);
  }, [left, send]);

  /** A follow-up, once Rx has answered the search. */
  const ask = useCallback(
    (question: string) => {
      const c = now.current;
      if (!c.spent && canFollowUp(c)) send(c, question);
    },
    [send],
  );

  /** Stop: the ask ends on the server without counting; a follow-up's question is back in the composer. */
  const stop = useCallback(() => {
    const askId = runner.stop();
    if (askId) setThread((c) => stopped(c, askId));
  }, [runner]);

  /** "Try again" after Rx was busy: the same question as a new ask. */
  const retry = useCallback(() => {
    const c = now.current;
    const last = c.turns[c.turns.length - 1];
    if (last && searchViewOf(last) === 'busy') send(c, last.question);
  }, [send]);

  const setDraft = useCallback((draft: string) => setThread((c) => ({ ...c, draft: draft.slice(0, RX_QUESTION_MAX) })), []);

  const report = useCallback(
    (askId: string) => {
      const q = now.current.query;
      const mark = () => setThread((c) => (c.query !== q ? c : { ...c, turns: c.turns.map((t) => (t.askId === askId && t.ask ? { ...t, ask: { ...t.ask, reported: true } } : t)) }));
      client.rxAsk.report({ id: askId }, {}).then(mark, () => undefined);
    },
    [client],
  );

  return { thread, left, row: rowOf(thread, left), start, ask, stop, retry, setDraft, report };
}

export type SearchRx = ReturnType<typeof useSearchRx>;
