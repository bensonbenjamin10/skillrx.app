import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import { batchOf, faultOf, FAULTS, FLOAT, labelNumber, lineOf, replyOf, stateOf, toastOf, type Batch, type KeepLine, type KeepState } from './keep';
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
export type KeepFloating = { kind: 'toast'; text: string; undo: Undoable | null } | { kind: 'amber'; lead: string; text: string; undo: Undoable | null; stays: boolean };

/** The strip's keep row: its line, and what its link does. */
export interface KeepRow {
  line: KeepLine;
  onLink: () => void;
}

interface Args {
  slug: string;
  /** The version of the note on screen: Rx's marks count characters of it. */
  version: number;
  /** Rx's show, while its marks are on the note. */
  show: Show | null;
  online: boolean;
  list: HighlightList;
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
export function useKeep({ slug, version, show, online, list }: Args) {
  const { client } = useSession();
  const [state, setState] = useState<KeepState>({ at: 'offer' });
  const [floating, setFloating] = useState<KeepFloating | null>(null);
  const turn = show?.turn ?? null;
  /** What the callbacks of a call read when it answers: the show then on screen, and whether the device is online. */
  const now = useRef({ turn, online, state });
  now.current = { turn, online, state };
  /** The call for the show on screen: sent again by "Try again"; undone by the row's Undo. */
  const job = useRef<{ batch: Batch; turn: string; labelN: number | null; undo: Undoable | null } | null>(null);

  /** Undoes a call on the server whose outcome is not known, so that it keeps nothing however late it arrives. */
  const bury = useCallback(
    (batchId: string, tries = TRIES) => {
      client.highlights.undo({ batchId }).then(
        (r) => r.removed > 0 && list.refresh(),
        () => tries > 1 && setTimeout(() => bury(batchId, tries - 1), AGAIN_MS),
      );
    },
    [client, list],
  );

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
          if (toast) setFloating({ kind: 'toast', text: toast.text, undo: toast.undo ? j.undo : null });
          if (mine()) setState(stateOf(r, j.labelN));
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
    job.current = { batch: batchOf(newAttemptId(), slug, version, show), turn: show.turn, labelN: labelNumber(show), undo: null };
    send(job.current);
  }, [show, slug, version, send]);

  const undo = useCallback(
    (u: Undoable) => {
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
  const onLink = useCallback(() => {
    const j = job.current;
    if (line.link === 'keep') keep();
    else if (line.link === 'again' && j) send(j);
    else if (line.link === 'undo' && j?.undo) undo(j.undo);
  }, [line.link, keep, send, undo]);

  return {
    /** The strip's last row, for a show that lit something that goes when Rx is done. */
    row: { line, onLink } satisfies KeepRow,
    floating,
    onFloatDone: useCallback(() => setFloating(null), []),
    onFloatUndo: undo,
  };
}
