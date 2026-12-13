import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import { afterRoom, allKept, batchOf, faultOf, FAULTS, FLOAT, lineOf, replyOf, sentLabel, shownState, stateOf, toastOf, type Batch, type KeepLine, type KeepState, type SentLabel } from './keep';
import type { NoteToasts } from '../noteToasts';
import type { KeptMarks } from './kept';
import type { Show } from './showMe';
import type { HighlightList } from './useHighlights';

/** A call of "Keep them" that can still be undone: its id, and the highlights it added. */
interface Undoable {
  batch: string;
  added: readonly string[];
  /** The ask whose marks it kept. */
  turn: string;
}

/** What floats over the foot of the note: the dark toast (what was kept), or the amber strip where Rx's strip is gone. */
export type KeepFloating =
  /** `keys`: the keep was asked from the keyboard, so the keyboard is put on Undo (the web). */
  { kind: 'toast'; text: string; undo: Undoable | null; keys: boolean } | { kind: 'amber'; lead: string; text: string; undo: Undoable | null; stays: boolean };

/** The strip's keep row: its line, and what its link does. */
export interface KeepRow {
  line: KeepLine;
  /** `byKeys`: pressed from the keyboard (the web). */
  onLink: (byKeys: boolean) => void;
  /** The last press of the link, or of the toast's Undo, came from the keyboard: the row takes the keyboard back when the pressed control goes. */
  keys: RefObject<boolean>;
}

interface Args {
  slug: string;
  /** The version of the note on screen: Rx's marks count characters of it. */
  version: number;
  /** Rx's show, while its marks are on the note. */
  show: Show | null;
  online: boolean;
  list: HighlightList;
  /** The doctor's highlights the note draws. */
  kept: KeptMarks;
  /** How many removals in My marks the server has taken since the note opened. */
  freed: number;
  /** The reader's toasts: one at a time, and this slot says what My marks could not once it closed. */
  toasts: NoteToasts;
  /** Opens My marks (the row's link when the note is full). */
  onMarks: () => void;
}

const failure = (e: unknown, online: boolean) => faultOf(e instanceof ApiCallError ? e : { code: 'BAD_RESPONSE', status: 0 }, online);
/** How long after a refused tombstone it is sent again, and how often at most. */
const AGAIN_MS = 5000;
const TRIES = 3;

/**
 * "Keep them" (boards KeepSomePhone, KeepStatesAnswers, KeepStatesFaults; rules in `keep.ts`): one call keeps the marks
 * of the show on screen as the doctor's highlights. A highlight turns yellow when the server says it is kept, never on
 * the tap. Every tap is a new call id; "Try again" sends the same call, and only after a failure with no answer. When
 * Rx is done with a keep still in doubt, the call is undone on the server, so one that arrives late keeps nothing and
 * "Not kept" stays true. Undo takes back only what its call added.
 */
export function useKeep({ slug, version, show, online, list, kept, freed, toasts, onMarks }: Args) {
  const { client } = useSession();
  const [last, setState] = useState<KeepState>({ at: 'offer' });
  // Marks kept from an earlier show of the same answer are kept still: the row says so, and does not offer them again.
  const all = useMemo(() => !!show && allKept(show, [...kept.words, ...kept.whole, ...kept.labels].map((k) => k.anchor)), [show, kept]);
  const state = shownState(last, all);
  // A mark removed in My marks, once the server has taken the removal, makes room: a row that said the note is full offers "Keep them" again.
  useEffect(() => {
    if (freed > 0) setState(afterRoom);
  }, [freed]);
  const keys = useRef(false);
  const [floating, setFloat] = useState<KeepFloating | null>(null);
  /** Another toast took the slot: this one goes, and what it said stays done. A line that waits for its Undo ("Not undone") stays. */
  const yieldSlot = useCallback(() => setFloat((f) => (f?.kind === 'amber' && f.stays ? f : null)), []);
  const setFloating = useCallback(
    (f: KeepFloating | null) => {
      if (f) toasts.take(yieldSlot);
      setFloat(f);
    },
    [toasts, yieldSlot],
  );
  useEffect(() => toasts.listen((line) => setFloating({ kind: 'amber', ...line, undo: null, stays: false })), [toasts, setFloating]);
  const turn = show?.turn ?? null;
  /** What the callbacks of a call read when it answers: the show then on screen, and whether the device is online. */
  const now = useRef({ turn, online, state: last });
  now.current = { turn, online, state: last };
  /** The call for the show on screen: sent again by "Try again"; undone by the row's Undo. */
  const job = useRef<{ batch: Batch; turn: string; label: SentLabel | null; undo: Undoable | null } | null>(null);
  /** Calls in doubt whose withdrawal did not get through: sent again when the device is back online. */
  const doubt = useRef(new Set<string>());

  /** Undoes a call on the server whose outcome is not known, so that it keeps nothing however late it arrives. */
  const bury = useCallback(
    (batchId: string, tries = TRIES) => {
      client.highlights.undo({ batchId }).then(
        (r) => r.removed > 0 && list.refresh(),
        () => (tries > 1 ? setTimeout(() => bury(batchId, tries - 1), AGAIN_MS) : doubt.current.add(batchId)),
      );
    },
    [client, list],
  );
  useEffect(() => {
    if (!online) return;
    const ids = [...doubt.current];
    doubt.current.clear();
    ids.forEach((id) => bury(id));
  }, [online, bury]);

  const send = useCallback(
    (j: NonNullable<typeof job.current>) => {
      const mine = () => job.current === j && now.current.turn === j.turn;
      setState({ at: 'keeping' });
      const sent = j.batch.body.marks;
      client.highlights.keep({ batchId: j.batch.id }, j.batch.body).then(
        (res) => {
          const r = replyOf(sent, res);
          if (r.kind === 'kept' || r.kind === 'had') list.add(r.highlights);
          j.undo = r.kind === 'kept' && r.added.length > 0 ? { batch: j.batch.id, added: r.added, turn: j.turn } : null;
          const toast = toastOf(r);
          if (toast) setFloating({ kind: 'toast', text: toast.text, undo: toast.undo ? j.undo : null, keys: keys.current && mine() });
          if (mine()) setState(stateOf(r, j.label));
          // Rx was done before the answer came, and nothing was kept: its marks went with it.
          else if (r.kind === 'none') setFloating({ kind: 'amber', lead: FLOAT.notKept.lead, text: FAULTS[r.fault], undo: null, stays: false });
        },
        (e: unknown) => {
          const f = failure(e, now.current.online);
          if (mine()) return setState({ at: 'failed', ...f });
          setFloating({ kind: 'amber', ...FLOAT.notKept, undo: null, stays: false });
          if (f.again) bury(j.batch.id);
        },
      );
    },
    [client, list, bury],
  );

  const keep = useCallback(() => {
    if (!show || now.current.state.at === 'keeping') return;
    job.current = { batch: batchOf(newAttemptId(), slug, version, show), turn: show.turn, label: sentLabel(show), undo: null };
    send(job.current);
  }, [show, slug, version, send]);

  const undo = useCallback(
    (u: Undoable, byKeys = false) => {
      keys.current = byKeys;
      setFloating(null);
      const shown = () => now.current.turn === u.turn;
      client.highlights.undo({ batchId: u.batch }).then(
        () => {
          list.drop(u.added);
          if (shown() && job.current?.batch.id === u.batch) {
            job.current = null;
            setState({ at: 'offer' });
          }
        },
        () => {
          // The marks are still kept: the strip says so while it is there, the floating strip when Rx is done.
          if (shown() && job.current?.batch.id === u.batch) setState({ at: 'notUndone' });
          else setFloating({ kind: 'amber', ...FLOAT.notUndone, undo: u, stays: true });
        },
      );
    },
    [client, list],
  );

  // Rx is done (or shows another answer): its strip and the row go. A call still in doubt is undone on the server;
  // an Undo that did not go through is offered again over the note; and the highlights are listed again.
  useEffect(() => {
    if (turn === null) return;
    return () => {
      const j = job.current;
      const was = now.current.state;
      job.current = null;
      setState({ at: 'offer' });
      if (j && was.at === 'failed' && was.again) bury(j.batch.id);
      if (j?.undo && was.at === 'notUndone') setFloating({ kind: 'amber', ...FLOAT.notUndone, undo: j.undo, stays: true });
      list.refresh();
    };
  }, [turn, bury, list]);

  const line = lineOf(state);
  const onLink = useCallback(
    (byKeys: boolean) => {
      const j = job.current;
      keys.current = byKeys;
      if (line.link === 'keep') keep();
      else if (line.link === 'again' && j) send(j);
      else if (line.link === 'undo' && j?.undo) undo(j.undo, byKeys);
      else if (line.link === 'marks') onMarks();
    },
    [line.link, keep, send, undo, onMarks],
  );

  return {
    /** The strip's last row, for a show that lit something that goes when Rx is done. */
    row: { line, onLink, keys } satisfies KeepRow,
    floating,
    onFloatDone: useCallback(() => setFloating(null), [setFloating]),
    onFloatUndo: undo,
  };
}
