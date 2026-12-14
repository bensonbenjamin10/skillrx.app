import { RX_AUTO_STEP_MS, type Block, type RxMark } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatcher } from '../../actions/dispatcher';
import { viewOf, type Conversation, type Turn } from './conversation';
import { at, back, byRx, held, highlightOf, lightOf, mediaAction, mediaStep, next, onMedia, pause, playOf, resume, setMoving, shown, stepAction, stepsItself, type MediaStep, type Show } from './showMe';

/** A little over the least the dispatcher allows between Rx's own moves, so a timer that fires early is not refused. */
const STEP_MS = RX_AUTO_STEP_MS + 50;
/** Long enough for the note to be laid out again after its frame changes. */
const RELAID_MS = 400;

interface Args {
  dispatcher: Dispatcher;
  convo: Conversation | null;
  /** The version of the note on screen, and the blocks of it this doctor is shown. */
  version: number;
  blocks: readonly Block[];
  /** Ask Rx is beside or under the note (not a sheet over it): Rx's marks are drawn as soon as it answers. */
  beside: boolean;
  /** Whether the note's own player of that video block is playing now. */
  playing: (block: string) => boolean;
}

/**
 * "Show me" in the reader (ADR-0009; boards Rx2ShowPhone, Rx2ShowTablet, Rx2PicturePhone, Rx2VideoWeb): keeps the show
 * (`showMe.ts`) and does every part of it through the dispatcher, as Rx: each mark is a `reader.highlight` on the
 * overlay, a picture's label is lit by `image.showLabel`, each step is a `reader.open` (a part of a video, on the
 * doctor's tap, a `media.playRange`), and ending the show undoes what it drew and stops the video. A mark, label or
 * video the doctor may not see (a block not shown to them, or past the meter's limit) is refused there and left out.
 * A step away from the video (Back to a mark) stops it, as the note moves away from it; a step onto a part that is
 * already playing only brings it into view.
 */
export function useShowMe({ dispatcher, convo, version, blocks, beside, playing }: Args) {
  const [show, setShow] = useState<Show | null>(null);
  const cur = useRef<Show | null>(null);
  /** "Let Rx move the screen", as the doctor last left it while this note is open. */
  const moving = useRef(false);
  /** The events that drew the marks and lit the label now on the note, and that started its video: Stop undoes each. */
  const drawn = useRef<string[]>([]);
  /** Those of them that started the video. */
  const plays = useRef<string[]>([]);
  const isPlaying = useRef(playing);
  isPlaying.current = playing;
  /** The turn whose video part Rx has started in the note, until the show ends. */
  const [played, setPlayed] = useState<string | null>(null);
  /** Whether the step before this one was the video or label step. */
  const wasOn = useRef(false);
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

  /** The picture label or video part a turn's answer points at, when the note as shown can show it. */
  const mediaOf = useCallback(
    (turn: Turn | undefined): MediaStep | null => {
      if (!turn || viewOf(turn, version) !== 'answer') return null;
      const m = mediaStep(turn.ask?.answer?.parts ?? [], blocks);
      return m && dispatcher.check(mediaAction(m), byRx(turn.askId)) === null ? m : null;
    },
    [dispatcher, version, blocks],
  );

  /** Ends the show: Rx's marks come off the note, its label goes back as it was, and a video it started stops. */
  const stop = useCallback(() => {
    drawn.current.forEach((id) => dispatcher.undo(id));
    drawn.current = [];
    plays.current = [];
    setPlayed(null);
    put(null);
  }, [dispatcher, put]);
  /** The video Rx started is stopped; the marks and the lit label stay. */
  const unplay = useCallback(() => {
    if (plays.current.length === 0) return;
    const ids = plays.current;
    plays.current = [];
    ids.forEach((id) => dispatcher.undo(id));
    drawn.current = drawn.current.filter((id) => !ids.includes(id));
    setPlayed(null);
  }, [dispatcher]);

  /** Draws a turn's marks and lights its label (taking off any others); the show, or null when there is nothing to show. */
  const reveal = useCallback(
    (turnId: string): Show | null => {
      if (cur.current?.turn === turnId) return cur.current;
      stop();
      const turn = turns.current.find((t) => t.askId === turnId);
      const ok: RxMark[] = [];
      for (const m of marksOf(turn)) {
        const e = dispatcher.dispatch(highlightOf(m), byRx(turnId));
        if (e.result !== 'done') continue;
        drawn.current.push(e.id);
        ok.push(m);
      }
      let media = mediaOf(turn);
      if (media?.kind === 'label') {
        const e = dispatcher.dispatch(lightOf(media), byRx(turnId));
        if (e.result === 'done') drawn.current.push(e.id);
        else media = null;
      }
      const s = ok.length > 0 || media ? shown(turnId, ok, moving.current, media) : null;
      put(s);
      return s;
    },
    [dispatcher, marksOf, mediaOf, put, stop],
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
      if (s.step === null) {
        dispatcher.teach(turnId);
        wasOn.current = false;
      }
      step((w) => at(w, n));
      return true;
    },
    [dispatcher, reveal, step],
  );

  // The frame changes under a show (a tablet is turned, a window resized). A sheet covers the note, so what was only
  // drawn or playing beside it ends, and the answer in the sheet offers it again. A walk goes on in the new frame: its
  // step is brought into view again, and a part of a video is not started again for that.
  const again = useRef(false);
  const was = useRef(beside);
  const relaid = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (was.current === beside) return;
    was.current = beside;
    const s = cur.current;
    if (!s) return;
    if (s.step === null) {
      if (!beside) stop();
      return;
    }
    // After the note has been laid out at its new width: a step taken sooner would go to where the words were.
    clearTimeout(relaid.current);
    relaid.current = setTimeout(() => {
      if (cur.current === null || cur.current.step === null) return;
      again.current = true;
      setStepped((n) => n + 1);
    }, RELAID_MS);
  }, [beside, stop]);
  useEffect(() => () => clearTimeout(relaid.current), []);

  // The step Rx is on is brought into view, after the note has drawn it lit: by Rx itself when Rx took the step. A
  // step the dispatcher refuses moves nothing, so Rx stops stepping by itself there instead of walking on unseen.
  useEffect(() => {
    const s = cur.current;
    const view = again.current;
    again.current = false;
    // Only a step away from the video stops it. A walk that starts at a mark while the doctor's part plays leaves it playing.
    const on = !!s && onMedia(s);
    if (wasOn.current && s && s.step !== null && !on) unplay();
    wasOn.current = on;
    const clip = s && onMedia(s) && s.media?.kind === 'clip' ? s.media : null;
    const action = s ? stepAction(s, view || (!!clip && plays.current.length > 0 && isPlaying.current(clip.block))) : null;
    if (!s || !action) return;
    const e = dispatcher.dispatch(action, byRx(s.turn, s.auto && !view));
    if (e.result === 'refused' && cur.current === s) put(held(s));
    else if (e.result === 'done' && action.name === 'media.playRange') {
      drawn.current.push(e.id);
      plays.current.push(e.id);
      setPlayed(s.turn);
    }
  }, [stepped, dispatcher, put, unplay]);

  /**
   * "Play in your note", beside the note: the part of the note's video a turn's answer points at plays in place, on
   * the doctor's tap, without a walk. False when it cannot be played here.
   */
  const play = useCallback(
    (turnId: string): boolean => {
      const s = reveal(turnId);
      if (s?.media?.kind !== 'clip') return false;
      const e = dispatcher.dispatch(playOf(s.media), byRx(turnId));
      if (e.result !== 'done') return false;
      drawn.current.push(e.id);
      plays.current.push(e.id);
      setPlayed(turnId);
      return true;
    },
    [dispatcher, reveal],
  );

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

  // Beside the note, the marks of a new answer are drawn, and its label lit, as it arrives (once: Stop takes them off
  // for good). An answer that is only a part of a video shows nothing until the doctor plays it: nothing is lit.
  const answered = beside && lastTurn && (marksOf(lastTurn).length > 0 || mediaOf(lastTurn)?.kind === 'label') ? lastTurn.askId : null;
  const offered = useRef<string | null>(null);
  useEffect(() => {
    if (!answered || offered.current === answered) return;
    offered.current = answered;
    reveal(answered);
  }, [answered, reveal]);

  return {
    show,
    played,
    marksOf,
    mediaOf,
    reveal,
    start,
    play,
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
