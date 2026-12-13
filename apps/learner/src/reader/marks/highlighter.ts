import type { Block, ErrorCode, Highlight, HighlightMark, KeepHighlightsBody, KeepHighlightsResponse, RxAnchor } from '@skillrx/contracts';
import { anchorKey, type Picked } from '../rx/anchor';
import { FAULTS, faultOf, replyOf, type KeepFault } from '../rx/keep';
import { partText } from './markRows';

/**
 * "Highlight" in the selection pill (rule 23 of the selection pill; rules 18 to 23 of the pill's Save and Highlight
 * spec, board HighlightStates): the selected words become one of the doctor's own highlights, through the same route
 * as "Keep them", as the doctor's own (`origin: doctor`). The words turn yellow on the tap; what the server answers
 * decides whether the yellow stays, waits or goes. Pure: what is sent, what an answer or a failure means, and every
 * line. `useHighlighter` holds the calls.
 */

const MARK = 1;
export const highlightBody = (topic: string, version: number, anchor: RxAnchor): KeepHighlightsBody => ({ topic, version, origin: { by: 'doctor' }, marks: [{ n: MARK, anchor }] });

/** The words as they are drawn before the server has answered: a highlight of the doctor's own that only this screen has. */
export const pendingHighlight = (id: string, anchor: RxAnchor, version: number, at: string): Highlight => ({ id, anchor, origin: 'doctor', askId: null, label: null, version, fits: true, at });

/**
 * How a Highlight ended.
 * `made`: this call made the highlight (Undo takes it back). `had`: it was the doctor's already (rule 19).
 * `refused`: the server will not take it on a second try either, so the yellow goes (rule 21).
 * `waits`: it may still go through, so the yellow waits as drawn (rule 22). `same`: the server gave no verdict (no
 * network, a timeout, a server fault, too many changes in a minute), so "Try again" sends the same call, id and body;
 * after a verdict a new try is a new call.
 */
export type Outcome =
  | { kind: 'made' | 'had'; highlight: Highlight }
  | { kind: 'refused'; fault: Extract<KeepFault, 'full' | 'gone' | 'refused'> }
  | { kind: 'waits'; fault: Extract<KeepFault, 'changed' | 'offline' | 'fault'>; same: boolean };

/** What the server's answer means. */
export function outcomeOf(sent: readonly HighlightMark[], res: KeepHighlightsResponse): Outcome {
  const r = replyOf(sent, res);
  if (r.kind === 'none') return r.fault === 'changed' ? { kind: 'waits', fault: 'changed', same: false } : { kind: 'refused', fault: r.fault };
  // Both lists empty: the call was undone before it answered. Nothing is highlighted, and a new call may be.
  if (r.kind === 'undone' || !r.highlights[0]) return { kind: 'waits', fault: 'fault', same: false };
  return { kind: r.kind === 'kept' && r.added.length > 0 ? 'made' : 'had', highlight: r.highlights[0] };
}

/** What a call that failed means. */
export function failureOf(e: { code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE'; status: number }, online: boolean): Outcome {
  const f = faultOf(e, online);
  if (f.again) return { kind: 'waits', fault: f.fault === 'offline' ? 'offline' : 'fault', same: true };
  return { kind: 'refused', fault: f.fault === 'gone' ? 'gone' : 'refused' };
}

/**
 * The doctor's highlight that the selection is wholly inside (rule 19): the same place, and its words hold the
 * selected ones. A highlight on the whole part holds any words of it. Null: none, and the selection is sent (one
 * that only partly overlaps a highlight adds another).
 */
export function covering(anchor: RxAnchor, all: readonly Highlight[]): Highlight | null {
  const key = anchorKey(anchor);
  const inside = (h: RxAnchor) => !h.range || (!!anchor.range && h.range[0] <= anchor.range[0] && anchor.range[1] <= h.range[1]);
  return all.find((h) => h.fits && anchorKey(h.anchor) === key && inside(h.anchor)) ?? null;
}

/**
 * After "Reload" (rule 22): whether the new note still has the selected words where they were, so the highlight can
 * be saved on it. (The pill only ever holds words: a paragraph, an item, a cell, or some of one.)
 */
export function stillThere(blocks: readonly Block[], picked: Picked): boolean {
  const block = blocks.find((b) => b.id === picked.anchor.block);
  if (!block) return false;
  const text = partText(block, picked.anchor);
  if (text === null) return false;
  const { range } = picked.anchor;
  return range ? range[1] <= text.length && text.slice(range[0], range[1]) === picked.quote : text.trim() === picked.quote.trim();
}

/** What the doctor can do about a highlight that was not saved. */
export type HighlightWayOut = 'reload' | 'again' | 'marks' | null;

export const HIGHLIGHT_COPY = {
  made: 'Highlighted.',
  had: 'Already highlighted.',
  removed: 'Highlight removed.',
  notSaved: 'Not saved.',
  notUndone: { lead: 'Not undone.', text: 'The highlight is still there.' },
  /** The removal did not get through (My marks' own words for it). */
  notRemoved: (online: boolean) => ({ lead: 'Not removed.', text: online ? 'The mark is still here.' : 'You’re offline.' }),
} as const;

/**
 * The amber line for a highlight that was not saved, and its way out: the new note, the same call again, or My marks
 * where room is made. With "Reload" or "Try again" the line stays until that works or the doctor moves on.
 */
export function notSaved(fault: KeepFault): { lead: string; text: string; way: HighlightWayOut } {
  const text = fault === 'refused' ? 'This can’t be saved.' : FAULTS[fault];
  return { lead: HIGHLIGHT_COPY.notSaved, text, way: fault === 'changed' ? 'reload' : fault === 'offline' || fault === 'fault' ? 'again' : fault === 'full' ? 'marks' : null };
}
