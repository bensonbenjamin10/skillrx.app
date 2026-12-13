import { RX_QUESTION_MAX } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import type { Picked } from './anchor';
import { createAskRunner, type AskClock } from './askRunner';
import { parentOf, pending, settled, stopped, withTurn, type Conversation } from './conversation';

const CLOCK: AskClock = {
  now: () => Date.now(),
  later: (fn, ms) => {
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
  },
};

/**
 * Ask Rx about a selected line of the open note (R1-21; routes in docs/domains/learning.md). The app sends the anchor,
 * never the note's text; each ask has its own id and is run by `askRunner`, which stops on the server every ask the
 * doctor no longer waits for. The server alone answers, counts the day's answers and says when they are used.
 */
export function useAskRx(slug: string) {
  const { client } = useSession();
  const [convo, setConvo] = useState<Conversation | null>(null);
  const now = useRef<Conversation | null>(null);
  now.current = convo;
  // Moves on whenever a conversation is opened or closed, so a late reply about an earlier one is dropped.
  const opened = useRef(0);
  const runner = useMemo(
    () =>
      createAskRunner(
        { ask: (body) => client.rxAsk.ask(body), get: (id) => client.rxAsk.get({ id }), cancel: (id) => client.rxAsk.cancel({ id }) },
        CLOCK,
        (askId, o) => setConvo((c) => c && settled(c, askId, o)),
      ),
    [client],
  );
  // Leaving the note ends an ask still being read, so it does not count.
  useEffect(() => () => void runner.stop(), [runner]);

  /** Opens a conversation about `picked` (ending the one before it); `draft`: a question to put in the composer. */
  const open = useCallback(
    (picked: Picked, draft = '') => {
      runner.stop();
      const mine = ++opened.current;
      setConvo({ picked, openers: null, check: null, turns: [], checks: [], draft, spent: false });
      const fill = (openers: string[], spent: boolean, check: Conversation['check'] = null) => opened.current === mine && setConvo((c) => c && { ...c, openers, spent, check });
      client.rxAsk.openers({ topic: slug, anchor: picked.anchor }).then((r) => fill(r.suggestions, r.left <= 0, r.check), () => fill([], false));
    },
    [client, slug, runner],
  );

  const close = useCallback(() => {
    runner.stop();
    opened.current++;
    setConvo(null);
  }, [runner]);

  const ask = useCallback(
    (question: string) => {
      const c = now.current;
      const q = question.trim().slice(0, RX_QUESTION_MAX);
      if (!c || c.spent || q.length < 2 || runner.busy() || pending(c.turns[c.turns.length - 1])) return;
      const askId = newAttemptId();
      const parentId = parentOf(c.turns);
      setConvo(withTurn(c, { askId, question: q, ask: null, failure: null, startedAt: Date.now() }));
      runner.start({ askId, question: q, topic: slug, anchor: c.picked.anchor, ...(parentId ? { parentId } : {}) });
    },
    [slug, runner],
  );

  /** Stop: the ask ends on the server without counting, and the question is back in the composer. */
  const stop = useCallback(() => {
    const askId = runner.stop();
    if (askId) setConvo((c) => c && stopped(c, askId));
  }, [runner]);

  /** "Try again" after Rx was busy: the same question as a new ask. */
  const retry = useCallback(() => {
    const last = now.current?.turns[now.current.turns.length - 1];
    if (last?.failure === 'busy' || last?.ask?.state === 'unavailable') ask(last.question);
  }, [ask]);

  const setDraft = useCallback((draft: string) => setConvo((c) => c && { ...c, draft: draft.slice(0, RX_QUESTION_MAX) }), []);

  const report = useCallback(
    (askId: string) => {
      const mine = opened.current;
      const mark = () => opened.current === mine && setConvo((c) => c && { ...c, turns: c.turns.map((t) => (t.askId === askId && t.ask ? { ...t, ask: { ...t.ask, reported: true } } : t)) });
      client.rxAsk.report({ id: askId }, {}).then(mark, () => undefined);
    },
    [client],
  );

  /** The conversation's checks ("Check me"): opened and closed by the `check.run` action, moved on by the doctor's taps. */
  const change = useCallback((to: (c: Conversation) => Conversation) => setConvo((c) => c && to(c)), []);

  return { convo, open, close, ask, stop, retry, setDraft, report, change };
}
