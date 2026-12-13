import { ApiCallError } from '@skillrx/api-client';
import { useCallback, useRef } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import type { NoteToastLine } from '../NoteToast';
import type { Picked } from '../rx/anchor';
import { faultOf, type KeepFault } from '../rx/keep';
import { useBury } from '../rx/useBury';
import type { HighlightList } from '../rx/useHighlights';
import { HIGHLIGHT_COPY, highlightBody, highlighted, notSaved } from './highlighter';

interface Args {
  slug: string;
  /** The version of the note on screen: the selection counts characters of it. */
  version: number;
  online: boolean;
  list: HighlightList;
  /** Shows a line over the foot of the note (null: takes it away). */
  say: (line: NoteToastLine | null) => void;
  /** Loads the note again (the note was updated). */
  onReload: () => void;
  /** Opens My marks, where room is made when the note is full. */
  onMarks: () => void;
}

/**
 * "Highlight" in the selection pill (rule 23; `highlighter.ts`): the selected words become the doctor's own highlight.
 * They turn yellow when the server says they are kept, never on the tap. The dark toast says "Highlighted." with Undo;
 * what was not saved is said in amber, with the way out where there is one. A call with no answer is undone on the
 * server, so "Not saved" stays true however late it arrives.
 */
export function useHighlighter({ slug, version, online, list, say, onReload, onMarks }: Args): (picked: Picked, byKeys: boolean) => void {
  const { client } = useSession();
  const bury = useBury(list, online);
  const now = useRef({ online, onReload, onMarks });
  now.current = { online, onReload, onMarks };

  const amber = useCallback(
    (fault: KeepFault) => {
      const { lead, text, way } = notSaved(fault);
      const action = way === 'reload' ? { label: 'Reload', onPress: () => now.current.onReload() } : way === 'marks' ? { label: 'My marks', onPress: () => now.current.onMarks() } : undefined;
      say({ kind: 'amber', lead, text, action });
    },
    [say],
  );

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

  return useCallback(
    (picked: Picked, byKeys: boolean) => {
      const batchId = newAttemptId();
      const body = highlightBody(slug, version, picked.anchor);
      client.highlights.keep({ batchId }, body).then(
        (res) => {
          const r = highlighted(body.marks, res);
          if (r.kind === 'not') return amber(r.fault);
          list.add([r.highlight]);
          const { id } = r.highlight;
          say(r.kind === 'made' ? { kind: 'toast', text: HIGHLIGHT_COPY.made, action: { label: 'Undo', onPress: (keys) => undo(batchId, id, keys) }, keys: byKeys } : { kind: 'toast', text: HIGHLIGHT_COPY.had });
        },
        (e: unknown) => {
          const f = faultOf(e instanceof ApiCallError ? e : { code: 'BAD_RESPONSE', status: 0 }, now.current.online);
          amber(f.fault);
          if (f.again) bury(batchId);
        },
      );
    },
    [client, slug, version, list, say, amber, undo, bury],
  );
}
