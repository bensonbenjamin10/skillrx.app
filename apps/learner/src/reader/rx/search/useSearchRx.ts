import { RX_QUESTION_MAX, type RxSource } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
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
/** iOS opens the next screen only once a Modal has gone. */
const MODAL_GONE_MS = Platform.OS === 'ios' ? 400 : 0;

/** Where the layer is: closed, open, or a phone's sheet stepped aside while she reads a section it named (rule 16). */
export type SearchLayer = 'closed' | 'open' | 'aside';

/**
 * Ask Rx from Search (D-76): `query` is the words of the results on screen. Nothing is asked until she taps the row
 * (`start`): that ask, of all her notes, is Search's short answer and the layer's first turn. A new search starts a new
 * thread, closes the layer and stops an ask still being read, so it does not count; so do `close` (for the ask) and
 * leaving Search. The thread, its scroll and her typed words survive closing, a result, a note visited from a chip and
 * a resize. The server alone answers, counts the day's answers and says when they are used.
 */
export function useSearchRx(query: string) {
  const { client } = useSession();
  const [kept, setThread] = useState<SearchThread>(() => searchThread(query));
  // Until the effect below has started the new search's thread, the old one is not shown under the new words.
  const thread = kept.query === query ? kept : searchThread(query);
  const [left, setLeft] = useState<number | null>(null);
  const [layer, setLayer] = useState<SearchLayer>('closed');
  const now = useRef(thread);
  now.current = thread;
  /** Where the layer's thread was scrolled to, so it opens again where she left it. */
  const scrollY = useRef(0);
  // Moves on each time an ask settles: a count fetched before it is older than the ask's own `left`.
  const settles = useRef(0);
  const runner = useMemo(
    () =>
      createAskRunner({ ask: (body) => client.rxAsk.ask(body), get: (id) => client.rxAsk.get({ id }), cancel: (id) => client.rxAsk.cancel({ id }) }, CLOCK, (askId, o) => {
        setThread((c) => {
          const next = settled(c, askId, o);
          return o.failure === 'limit' ? { ...next, spent: true } : next;
        });
        if (o.ask && o.ask.state !== 'reading') {
          settles.current++;
          setLeft(o.ask.left);
        }
        if (o.failure === 'limit') {
          settles.current++;
          setLeft(0);
        }
      }),
    [client],
  );
  useEffect(() => () => void runner.stop(), [runner]);
  useEffect(() => {
    runner.stop();
    setThread(searchThread(query));
    setLayer('closed');
    scrollY.current = 0;
  }, [query, runner]);

  // How many answers are left today, as Search opens and each time she comes back to it (and a stepped-aside sheet
  // comes back with her). Once asked, each ask's own `left` is newer.
  useFocusEffect(
    useCallback(() => {
      const mine = settles.current;
      let live = true;
      client.rxAsk.today().then((r) => live && settles.current === mine && setLeft(r.left), () => undefined);
      setLayer((l) => (l === 'aside' ? 'open' : l));
      return () => {
        live = false;
      };
    }, [client]),
  );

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

  /** Stop: the ask ends on the server without counting, and its question is back in the composer. */
  const stop = useCallback(() => {
    const askId = runner.stop();
    if (askId) setThread((c) => stopped(c, askId));
  }, [runner]);

  /** "Ask Rx a follow-up". */
  const open = useCallback(() => setLayer('open'), []);

  /**
   * Every way the layer closes (✕, Esc, a tap on the dimmed Search, Back, a result tapped beside it): a follow-up Rx is
   * still reading is stopped, so an answer nobody sees is never counted, and its question waits in the field.
   */
  const close = useCallback(() => {
    if (layer !== 'closed' && pending(now.current.turns[now.current.turns.length - 1]) && now.current.turns.length > 1) stop();
    setLayer('closed');
  }, [layer, stop]);

  /**
   * A chip: `go` opens that note at that section. A sheet (a phone, an upright tablet) steps aside first and comes back
   * when she returns to Search; the pane stays where it is.
   */
  const source = useCallback((s: RxSource, sheet: boolean, go: (s: RxSource) => void) => {
    if (!sheet) return go(s);
    setLayer('aside');
    setTimeout(() => go(s), MODAL_GONE_MS);
  }, []);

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

  return { thread, left, row: rowOf(thread, left), layer, scrollY, open, close, source, start, ask, stop, retry, setDraft, report };
}

export type SearchRx = ReturnType<typeof useSearchRx>;
