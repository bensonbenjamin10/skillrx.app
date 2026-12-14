import { ApiCallError } from '@skillrx/api-client';
import type { Block, Highlight, KeepHighlightsBody } from '@skillrx/contracts';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import type { NoteToastLine } from '../NoteToast';
import type { Picked } from '../rx/anchor';
import { carry } from '../rx/carry';
import { useBury } from '../rx/useBury';
import type { HighlightList } from '../rx/useHighlights';
import { covering, failureOf, HIGHLIGHT_COPY, highlightBody, notSaved, outcomeOf, pendingHighlight, stillThere, type Outcome } from './highlighter';

interface Args {
  slug: string;
  /** The version of the note on screen: the selection counts characters of it. */
  version: number;
  /** The blocks this doctor is shown. */
  blocks: readonly Block[];
  online: boolean;
  /** The doctor's highlights in this note as the server has them, and the list on screen. */
  all: readonly Highlight[];
  list: HighlightList;
  /** Shows a line over the foot of the note (null: takes it away). `onGone`: the line left the slot, whatever took it. */
  say: (line: NoteToastLine | null, onGone?: () => void) => void;
  /** Loads the note again (the note was updated). */
  onReload: () => void;
  /** Opens My marks, where room is made when the note is full. */
  onMarks: () => void;
}

/** One call: "Try again" with no verdict sends it again as it is. `pid`: the yellow drawn for it before any answer. */
interface Try {
  batchId: string;
  body: KeepHighlightsBody;
  pid: string;
  picked: Picked;
}

/**
 * "Highlight" in the selection pill (rules 18 to 23 of the pill's Save and Highlight spec, board HighlightStates;
 * `highlighter.ts`). The words turn yellow on the tap and the call is sent. Made: "Highlighted." with Undo. The
 * doctor's already (the server says so, or the selection is inside a highlight on screen, which sends nothing):
 * "Already highlighted." with Remove; a removal is held while "Highlight removed." offers Undo, as My marks holds its
 * own, and is sent when that line goes. Refused for good: the yellow goes and an amber line says why. It may still go
 * through (no network, no verdict, the note was updated): the yellow waits and the amber line stays, with "Try again"
 * or "Reload"; when the doctor moves on instead the yellow goes, and a call that may still arrive is withdrawn on the
 * server, so "Not saved" stays true. After Reload the words are highlighted on the new note if it still has them.
 */
export function useHighlighter({ slug, version, blocks, online, all, list, say, onReload, onMarks }: Args): (picked: Picked, byKeys: boolean) => void {
  const { client } = useSession();
  const bury = useBury(list, online);
  const now = useRef({ online, all, onReload, onMarks });
  now.current = { online, all, onReload, onMarks };
  /** The yellows drawn here that the server has not answered for yet. */
  const drawn = useRef(new Map<string, Highlight>());
  /** A call that answers after the doctor has left the note says nothing: there is no screen to say it on. */
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  const unpend = useCallback(
    (pid: string) => {
      drawn.current.delete(pid);
      list.unpend(pid);
    },
    [list],
  );
  /** The removal whose Undo is on offer. */
  const removing = useRef<Highlight | null>(null);

  const undo = useCallback(
    (batchId: string, id: string, byKeys: boolean) => {
      say(null);
      client.highlights.undo({ batchId }).then(
        () => list.drop([id]),
        // The highlight is still there: the line stays until Undo works or the doctor leaves the note.
        () => say({ kind: 'amber', ...HIGHLIGHT_COPY.notUndone, action: { label: 'Undo', onPress: (keys) => undo(batchId, id, keys) }, stays: true, keys: byKeys }),
      );
    },
    [client, list, say],
  );

  /** "Highlight removed." has gone without its Undo: the server is told. One that does not get through puts the yellow back. */
  const flush = useCallback(
    (h: Highlight) => {
      if (removing.current !== h) return;
      removing.current = null;
      // A keep brought it back meanwhile: it stays.
      if (!list.holds(h.id)) return;
      client.highlights.remove({ id: h.id }).then(
        // Also when it was gone already (`removed: 0`): it is off the note, as asked.
        () => list.back(h.id),
        () => {
          list.back(h.id, h);
          say({ kind: 'amber', ...HIGHLIGHT_COPY.notRemoved(now.current.online) });
        },
      );
    },
    [client, list, say],
  );
  const remove = useCallback(
    (h: Highlight, byKeys: boolean) => {
      list.hold(h.id);
      removing.current = h;
      const back = () => {
        if (removing.current !== h) return;
        removing.current = null;
        list.back(h.id, h);
        say(null);
      };
      say({ kind: 'toast', text: HIGHLIGHT_COPY.removed, action: { label: 'Undo', onPress: back }, keys: byKeys }, () => flush(h));
    },
    [list, say, flush],
  );
  const had = useCallback((h: Highlight, byKeys: boolean) => say({ kind: 'toast', text: HIGHLIGHT_COPY.had, action: { label: 'Remove', onPress: (keys) => remove(h, keys) }, keys: byKeys }), [say, remove]);

  const send = useCallback(
    (t: Try, byKeys: boolean) => {
      const settle = (o: Outcome) => {
        if (!here.current) return;
        if ('highlight' in o) {
          const h = o.highlight;
          list.add([h]);
          unpend(t.pid);
          return o.kind === 'made' ? say({ kind: 'toast', text: HIGHLIGHT_COPY.made, action: { label: 'Undo', onPress: (keys) => undo(t.batchId, h.id, keys) }, keys: byKeys }) : had(h, byKeys);
        }
        const { lead, text, way } = notSaved(o.fault);
        if (o.kind === 'refused') {
          unpend(t.pid);
          return say({ kind: 'amber', lead, text, action: way === 'marks' ? { label: 'My marks', onPress: () => now.current.onMarks() } : undefined });
        }
        const { same } = o;
        /** Whoever acts on this waiting call first has it: its action, or the doctor moving on. Each line has its own, so two calls out at once never answer for each other. */
        let open = true;
        const take = (): boolean => {
          if (!open) return false;
          open = false;
          return true;
        };
        const reload = () => {
          if (!take()) return;
          carry.putMark({ slug, picked: t.picked });
          router.setParams({ at: t.picked.anchor.block });
          now.current.onReload();
        };
        const again = (keys: boolean) => {
          if (!take()) return;
          say(null);
          send(same ? t : { ...t, batchId: newAttemptId() }, keys);
        };
        say({ kind: 'amber', lead, text, action: way === 'reload' ? { label: 'Reload', onPress: reload } : { label: 'Try again', onPress: again }, stays: true, keys: byKeys }, () => {
          // The doctor moved on (a new selection, another line, leaving the note): the yellow goes.
          if (!take()) return;
          unpend(t.pid);
          if (same) bury(t.batchId);
        });
      };
      client.highlights.keep({ batchId: t.batchId }, t.body).then(
        (res) => settle(outcomeOf(t.body.marks, res)),
        (e: unknown) => settle(failureOf(e instanceof ApiCallError ? e : { code: 'BAD_RESPONSE', status: 0 }, now.current.online)),
      );
    },
    [client, slug, list, say, undo, had, bury, unpend],
  );

  const highlight = useCallback(
    (picked: Picked, byKeys: boolean) => {
      const mine = covering(picked.anchor, now.current.all);
      if (mine) return had(mine, byKeys);
      // Inside a yellow that still waits for its answer: nothing more is sent, and there is nothing to remove yet.
      if (covering(picked.anchor, [...drawn.current.values()])) return say({ kind: 'toast', text: HIGHLIGHT_COPY.had });
      const pid = newAttemptId();
      const pending = pendingHighlight(pid, picked.anchor, version, new Date().toISOString());
      drawn.current.set(pid, pending);
      list.pend(pending);
      send({ batchId: newAttemptId(), body: highlightBody(slug, version, picked.anchor), pid, picked }, byKeys);
    },
    [slug, version, list, say, had, send],
  );

  // After "Reload": the words that were not saved are highlighted on the new note, if it still has them where they
  // were. If it does not, she is told once, so the yellow she saw is not simply gone.
  const carried = useRef(false);
  useEffect(() => {
    if (carried.current) return;
    carried.current = true;
    const c = carry.takeMark(slug);
    if (!c) return;
    if (stillThere(blocks, c.picked)) return highlight(c.picked, false);
    const { lead, text } = notSaved('refused');
    say({ kind: 'amber', lead, text });
  }, [slug, blocks, highlight, say]);

  return highlight;
}
