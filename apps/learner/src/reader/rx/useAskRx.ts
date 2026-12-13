import { ApiCallError } from '@skillrx/api-client';
import { RX_ANSWER_WAIT_MS, RX_QUESTION_MAX, type RxAsk } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import type { Picked } from './anchor';
import { parentOf, pending, settled, stopped, withTurn, type Conversation, type Failure } from './conversation';

/** How often a reading ask is looked at again, and how long past the server's own wait before it is given up. */
const POLL_MS = 1000;
const GRACE_MS = 2500;

const failureOf = (e: unknown): Failure => (e instanceof ApiCallError && e.code === 'RX_DAILY_LIMIT' ? 'limit' : e instanceof ApiCallError && e.code === 'NOT_FOUND' ? 'gone' : 'busy');

/**
 * Ask Rx about a selected line of the open note (R1-21; routes in docs/domains/learning.md). The app sends the anchor,
 * never the note's text; each ask has its own id (so a lost reply asks once), is looked at again about every second
 * while Rx reads, and can be stopped. The server alone answers, counts the day's answers and says when they are used.
 */
export function useAskRx(slug: string) {
  const { client } = useSession();
  const [convo, setConvo] = useState<Conversation | null>(null);
  const now = useRef<Conversation | null>(null);
  now.current = convo;
  // `run` moves on whenever the conversation is opened or closed, so a late reply to an earlier one is dropped.
  const live = useRef<{ run: number; askId: string | null; timer: ReturnType<typeof setTimeout> | null }>({ run: 0, askId: null, timer: null });

  /** Ends whatever is on its way: an ask still being read is stopped on the server, so it does not count. */
  const end = useCallback(() => {
    const l = live.current;
    if (l.timer) clearTimeout(l.timer);
    if (l.askId) void client.rxAsk.cancel({ id: l.askId }).catch(() => undefined);
    live.current = { run: l.run + 1, askId: null, timer: null };
  }, [client]);
  useEffect(() => end, [end]);

  const open = useCallback(
    (picked: Picked) => {
      end();
      const run = live.current.run;
      setConvo({ picked, openers: null, turns: [], draft: '' });
      const fill = (openers: string[]) => live.current.run === run && setConvo((c) => c && { ...c, openers });
      client.rxAsk.openers({ topic: slug, anchor: picked.anchor }).then((r) => fill(r.suggestions), () => fill([]));
    },
    [client, slug, end],
  );

  const close = useCallback(() => {
    end();
    setConvo(null);
  }, [end]);

  const settle = useCallback((run: number, askId: string, patch: { ask?: RxAsk; failure?: Failure }) => {
    if (live.current.run !== run || live.current.askId !== askId) return false;
    if (patch.failure || patch.ask?.state !== 'reading') live.current = { ...live.current, askId: null, timer: null };
    setConvo((c) => c && settled(c, askId, patch));
    return true;
  }, []);

  const watch = useCallback(
    (run: number, askId: string, until: number) => {
      live.current.timer = setTimeout(() => {
        void client.rxAsk
          .get({ id: askId })
          .then((r) => r.ask, () => null)
          .then((ask) => {
            if (live.current.run !== run || live.current.askId !== askId) return;
            if (ask && ask.state !== 'reading') return void settle(run, askId, { ask });
            if (Date.now() >= until) {
              void client.rxAsk.cancel({ id: askId }).catch(() => undefined);
              return void settle(run, askId, { failure: 'busy' });
            }
            if (ask) settle(run, askId, { ask });
            watch(run, askId, until);
          });
      }, POLL_MS);
    },
    [client, settle],
  );

  const ask = useCallback(
    (question: string) => {
      const c = now.current;
      const q = question.trim().slice(0, RX_QUESTION_MAX);
      if (!c || q.length < 2 || live.current.askId || pending(c.turns[c.turns.length - 1])) return;
      const askId = newAttemptId();
      const run = live.current.run;
      const parentId = parentOf(c.turns);
      live.current.askId = askId;
      setConvo(withTurn(c, { askId, question: q, ask: null, failure: null, startedAt: Date.now() }));
      client.rxAsk.ask({ askId, question: q, topic: slug, anchor: c.picked.anchor, ...(parentId ? { parentId } : {}) }).then(
        (r) => settle(run, askId, { ask: r.ask }) && r.ask.state === 'reading' && watch(run, askId, Date.now() + RX_ANSWER_WAIT_MS + GRACE_MS),
        (e: unknown) => settle(run, askId, { failure: failureOf(e) }),
      );
    },
    [client, slug, settle, watch],
  );

  /** Stop: the ask ends on the server without counting, and the question is back in the composer. */
  const stop = useCallback(() => {
    const { askId, timer, run } = live.current;
    if (!askId) return;
    if (timer) clearTimeout(timer);
    void client.rxAsk.cancel({ id: askId }).catch(() => undefined);
    live.current = { run, askId: null, timer: null };
    setConvo((c) => c && stopped(c, askId));
  }, [client]);

  /** "Try again" after Rx was busy: the same question as a new ask. */
  const retry = useCallback(() => {
    const last = now.current?.turns[now.current.turns.length - 1];
    if (last?.failure === 'busy' || last?.ask?.state === 'unavailable') ask(last.question);
  }, [ask]);

  const setDraft = useCallback((draft: string) => setConvo((c) => c && { ...c, draft: draft.slice(0, RX_QUESTION_MAX) }), []);

  const report = useCallback(
    (askId: string) => {
      const run = live.current.run;
      const mark = () => live.current.run === run && setConvo((c) => c && { ...c, turns: c.turns.map((t) => (t.askId === askId && t.ask ? { ...t, ask: { ...t.ask, reported: true } } : t)) });
      client.rxAsk.report({ id: askId }, {}).then(mark, () => undefined);
    },
    [client],
  );

  return { convo, open, close, ask, stop, retry, setDraft, report };
}
