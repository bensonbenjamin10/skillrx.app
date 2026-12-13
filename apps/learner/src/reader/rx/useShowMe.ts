import { RX_AUTO_STEP_MS, type RxMark } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatcher } from '../../actions/dispatcher';
import { viewOf, type Conversation, type Turn } from './conversation';
import { at, back, byRx, held, highlightOf, markAt, next, openOf, pause, resume, setMoving, shown, stepsItself, type Show } from './showMe';

/** A little over the least the dispatcher allows between Rx's own moves, so a timer that fires early is not refused. */
const STEP_MS = RX_AUTO_STEP_MS + 50;

interface Args {
  dispatcher: Dispatcher;
  convo: Conversation | null;
  /** The version of the note on screen. */
  version: number;
  /** Ask Rx is beside or under the note (not a sheet over it): Rx's marks are drawn as soon as it answers. */
  beside: boolean;
}

/**
 * "Show me" in the reader (ADR-0009; boards Rx2ShowPhone, Rx2ShowTablet): keeps the show (`showMe.ts`) and does every
 * part of it through the dispatcher, as Rx: each mark is a `reader.highlight` on the overlay, each step a
 * `reader.open`, and ending the show undoes the marks. A mark the doctor may not see (a block not shown to them, or
 * past the meter's limit) is refused there and left out of the walk.
 */
export function useShowMe({ dispatcher, convo, version, beside }: Args) {
  const [show, setShow] = useState<Show | null>(null);
  const cur = useRef<Show | null>(null);
  /** "Let Rx move the screen", as the doctor last left it while this note is open. */
  const moving = useRef(false);
  /** The events that drew the marks now on the overlay. */
  const drawn = useRef<string[]>([]);
  /** Counts every step taken, so the same step asked for again is shown again. */
  const [stepped, setStepped] = useState(0);
  const turns = useRef<readonly Turn[]>([]);
  turns.current = convo?.turns ?? [];

  const put = useCallback((s: Show | null) => {
    cur.current = s;
    setShow(s);
  }, []);

  /** The marks of a turn's answer that can be drawn in the note as it is shown. */
  const marksOf = useCallback(
    (turn: Turn | undefined): RxMark[] => {
      if (!turn || viewOf(turn, version) !== 'answer') return [];
      return (turn.ask?.answer?.marks ?? []).filter((m) => dispatcher.check(highlightOf(m), byRx(turn.askId)) === null);
    },
    [dispatcher, version],
  );

  /** Ends the show: Rx's marks come off the note. */
  const stop = useCallback(() => {
    drawn.current.forEach((id) => dispatcher.undo(id));
    drawn.current = [];
    put(null);
  }, [dispatcher, put]);

  /** Draws a turn's marks (taking off any others); the show, or null when none of them can be drawn. */
  const reveal = useCallback(
    (turnId: string): Show | null => {
      if (cur.current?.turn === turnId) return cur.current;
      stop();
      const ok: RxMark[] = [];
      for (const m of marksOf(turns.current.find((t) => t.askId === turnId))) {
        const e = dispatcher.dispatch(highlightOf(m), byRx(turnId));
        if (e.result !== 'done') continue;
        drawn.current.push(e.id);
        ok.push(m);
      }
      const s = ok.length > 0 ? shown(turnId, ok, moving.current) : null;
      put(s);
      return s;
    },
    [dispatcher, marksOf, put, stop],
  );

  const step = useCallback(
    (to: (s: Show) => Show) => {
      if (!cur.current) return;
      put(to(cur.current));
      setStepped((n) => n + 1);
    },
    [put],
  );
  /** "Show me", or a tapped number: the walk at that mark of that turn. False when there is nothing to show. */
  const start = useCallback(
    (turnId: string, n?: number): boolean => {
      const s = reveal(turnId);
      if (!s) return false;
      // A new walk is a new teaching: the dispatcher counts Rx's own steps from here, as the strip does.
      if (s.step === null) dispatcher.teach(turnId);
      step((w) => at(w, n));
      return true;
    },
    [dispatcher, reveal, step],
  );

  // The step Rx is on is brought into view, after the note has drawn it lit: by Rx itself when Rx took the step. A
  // step the dispatcher refuses moves nothing, so Rx stops stepping by itself there instead of walking on unseen.
  useEffect(() => {
    const s = cur.current;
    const m = s ? markAt(s) : null;
    if (!s || !m) return;
    const e = dispatcher.dispatch(openOf(m), byRx(s.turn, s.auto));
    if (e.result === 'refused' && cur.current === s) put(held(s));
  }, [stepped, dispatcher, put]);

  // "Let Rx move the screen": Rx takes the next step by itself, one at a time, until paused, stopped or at the end.
  useEffect(() => {
    if (!show || !stepsItself(show)) return;
    const id = setTimeout(() => step((s) => (stepsItself(s) ? next(s, true) : s)), STEP_MS);
    return () => clearTimeout(id);
  }, [show, step]);

  // A new question, or the conversation closing, ends the show; so does the note changing under the answer.
  const lastTurn = convo?.turns[convo.turns.length - 1];
  const lastId = lastTurn?.askId ?? null;
  useEffect(() => stop, [lastId, stop]);
  const shownTurn = show ? convo?.turns.find((t) => t.askId === show.turn) : undefined;
  const gone = !!show && (!shownTurn || viewOf(shownTurn, version) !== 'answer');
  useEffect(() => {
    if (gone) stop();
  }, [gone, stop]);

  // Beside the note, the marks of a new answer are drawn as it arrives (once: Stop takes them off for good).
  const answered = beside && lastTurn && marksOf(lastTurn).length > 0 ? lastTurn.askId : null;
  const offered = useRef<string | null>(null);
  useEffect(() => {
    if (!answered || offered.current === answered) return;
    offered.current = answered;
    reveal(answered);
  }, [answered, reveal]);

  return {
    show,
    marksOf,
    reveal,
    start,
    stop,
    next: useCallback(() => step((s) => next(s)), [step]),
    back: useCallback(() => step(back), [step]),
    /** Out of the walk, the marks still shown (a tablet's "Back to answer"). */
    leave: useCallback(() => cur.current && put({ ...cur.current, step: null, paused: false }), [put]),
    pause: useCallback(() => cur.current && put(pause(cur.current)), [put]),
    resume: useCallback(() => cur.current && put(resume(cur.current)), [put]),
    setMoving: useCallback(
      (on: boolean) => {
        moving.current = on;
        if (cur.current) put(setMoving(cur.current, on));
      },
      [put],
    ),
  };
}
