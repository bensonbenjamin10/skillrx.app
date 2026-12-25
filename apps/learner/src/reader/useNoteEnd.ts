import type { TopicLearningState } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../network/useOnline';
import { leaveOnce } from './leaveOnce';
import { countedAnswers, END_DWELL_MS, endStep, readToEnd } from './noteEnd';
import { beginsAtStart } from './position';
import type { Answer } from './useAnswers';
import { leaveNote, useFinish } from './useFinish';
import { useNextNote } from './useNextNote';
import { useReadSoFar } from './useReadSoFar';
import { useReadingClock } from './useReadingClock';
import type { usePosition } from './usePosition';

/** How long leaving waits for a finish on its way. */
const LEAVE_WAIT_MS = 2500;

interface Args {
  slug: string;
  ids: readonly string[];
  state: Pick<TopicLearningState, 'completedAt' | 'attempts'>;
  opening: { opened: string | null; furthest: string | null };
  pos: Pick<ReturnType<typeof usePosition>, 'saveAt' | 'atEnd'>;
  /** The note's minutes at her depth. */
  minutes: number;
  answers: Readonly<Record<string, Answer>>;
}

/**
 * The end of the note (board ReaderPhoneEnd, ADR-0035 §4): reading to it finishes the note, with no button to press.
 * Its last words have to stay in view a moment, after enough of the note's own time (`readToEnd`); otherwise the end
 * offers "Mark as read". A note finished before is brought up to date there. A finish that failed for want of a
 * connection is sent again once there is one, while the note is open.
 */
export function useNoteEnd({ slug, ids, state, opening, pos, minutes, answers }: Args) {
  const seconds = useReadingClock();
  const { saveAt, atEnd } = pos;
  const last = ids[ids.length - 1];
  const saveEnd = useCallback(async () => (last ? saveAt(last) : undefined), [last, saveAt]);
  // Only a sitting that starts at the note's start times the note (not one opened at a card, or come back to part-way).
  const [timed] = useState(() => !opening.opened && beginsAtStart(ids, opening.furthest));
  const before = !!state.completedAt;
  const { finish, record, recount, finishAndLeave } = useFinish({ slug, alreadyFinished: before, saveEnd, timed, seconds });
  const { state: now } = finish;
  const soFar = useReadSoFar(slug, seconds, before || now === 'done');
  /** The end asks: it was reached without the note having been read, or she has not moved in a note opened at its end. */
  const [asks, setAsks] = useState(false);
  const dwell = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = useCallback(() => {
    if (dwell.current) clearTimeout(dwell.current);
    dwell.current = null;
  }, []);
  useEffect(() => stop, [stop]);
  const step = useCallback((still: boolean) => {
    const next = endStep({ finish: now, atEnd: atEnd(), before, read: readToEnd(soFar(), minutes), still });
    if (next === 'stop') stop();
    if (next === 'ask') setAsks(true);
    if (next !== 'wait' || dwell.current) return;
    dwell.current = setTimeout(() => {
      dwell.current = null;
      if (atEnd()) void record();
    }, END_DWELL_MS);
  }, [now, atEnd, before, soFar, minutes, stop, record]);
  /** On her own scroll, with the whole note open and no voice reading it. */
  const scrolled = useCallback(() => step(false), [step]);
  const opened = useRef(step);
  opened.current = step;
  useEffect(() => {
    const t = setTimeout(() => opened.current(true), END_DWELL_MS);
    return () => clearTimeout(t);
  }, []);

  useWhenBackOnline(() => void record(), finish.state === 'failed' && finish.offline);
  const next = useNextNote(slug, now === 'done');
  const first = finish.state === 'done' && finish.result.firstFinish;
  /** Out of the note, once a finish on its way has said whether it was her first ever (a slow one is not waited for). */
  const [leaving] = useState(leaveOnce);
  useEffect(() => {
    leaving.here();
    return leaving.gone;
  }, [leaving]);
  const out = useCallback((otherwise: (sent: boolean) => void) => {
    const late = () => new Promise<null>((r) => setTimeout(() => r(null), LEAVE_WAIT_MS));
    return leaving.go(now === 'sending' ? Promise.race([record(), late()]) : null, (sent) => (first || sent?.firstFinish ? leaveNote(slug, true) : otherwise(!!sent)));
  }, [slug, first, now, record, leaving]);
  const leave = useCallback(() => void out((sent) => leaveNote(slug, false, !before && (now === 'done' || sent))), [out, slug, before, now]);
  const checked = useMemo(() => countedAnswers(answers, state.attempts), [answers, state.attempts]);
  // A check answered after the finish (or one that was waiting for a connection): the server counts again.
  const graded = checked.filter((a) => a.status === 'done').length;
  const counted = useRef(graded);
  useEffect(() => {
    // One graded while the finish was on its way may have missed its count.
    if (now === 'sending' || counted.current === graded) return;
    counted.current = graded;
    if (now === 'done') void recount();
  }, [now, graded, recount]);
  return { finish, record, finishAndLeave, scrolled, asks, before, next, first, leave, out, checked };
}
export type NoteEnding = ReturnType<typeof useNoteEnd>;
