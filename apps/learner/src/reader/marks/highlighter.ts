import type { Highlight, HighlightMark, KeepHighlightsBody, KeepHighlightsResponse, RxAnchor } from '@skillrx/contracts';
import { FAULTS, replyOf, type KeepFault } from '../rx/keep';

/**
 * "Highlight" in the selection pill (rule 23 of the selection pill; the keep rules' amber line for what was not saved):
 * the selected words become one of the doctor's own highlights, through the same route as "Keep them", as the doctor's
 * own (`origin: doctor`). Pure: what is sent, what an answer means, and every line. `useHighlighter` holds the call.
 */

const MARK = 1;
export const highlightBody = (topic: string, version: number, anchor: RxAnchor): KeepHighlightsBody => ({ topic, version, origin: { by: 'doctor' }, marks: [{ n: MARK, anchor }] });

/** `made`: this call made the highlight (Undo takes it back); `had`: it was the doctor's already. */
export type Highlighted = { kind: 'made' | 'had'; highlight: Highlight } | { kind: 'not'; fault: KeepFault };

export function highlighted(sent: readonly HighlightMark[], res: KeepHighlightsResponse): Highlighted {
  const r = replyOf(sent, res);
  if (r.kind === 'none') return { kind: 'not', fault: r.fault };
  // Both lists empty: the call was undone before it answered. Nothing is highlighted.
  if (r.kind === 'undone' || !r.highlights[0]) return { kind: 'not', fault: 'fault' };
  return { kind: r.kind === 'kept' && r.added.length > 0 ? 'made' : 'had', highlight: r.highlights[0] };
}

/** What the doctor can do about a highlight that was not saved. */
export type HighlightWayOut = 'reload' | 'marks' | null;

export const HIGHLIGHT_COPY = {
  made: 'Highlighted.',
  had: 'Already highlighted.',
  notSaved: 'Not saved.',
  notUndone: { lead: 'Not undone.', text: 'The highlight is still there.' },
} as const;

/** The amber line for a highlight that was not saved, and its way out: the new note, or My marks where room is made. */
export function notSaved(fault: KeepFault): { lead: string; text: string; way: HighlightWayOut } {
  const text = fault === 'refused' ? 'This can’t be saved.' : FAULTS[fault];
  return { lead: HIGHLIGHT_COPY.notSaved, text, way: fault === 'changed' ? 'reload' : fault === 'full' ? 'marks' : null };
}
