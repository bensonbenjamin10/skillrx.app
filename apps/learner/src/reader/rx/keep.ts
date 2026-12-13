import type { ErrorCode, Highlight, HighlightDrop, HighlightMark, KeepHighlightsBody, KeepHighlightsResponse, RxAnchor } from '@skillrx/contracts';
import { anchorOf, type Show } from './showMe';

/**
 * "Keep them" under an Ask Rx answer (boards KeepSomePhone, KeepStatesAnswers, KeepStatesFaults; Decision Log D-59):
 * Rx's marks are an overlay that goes when Rx is done, unless the doctor keeps them, and then they are the doctor's own
 * highlights. What was kept is said by the dark toast, with Undo; what was not is said by the strip's own last line,
 * starting "Not kept". Pure: what is sent, what an answer or a failure means, and every line. `useKeep` holds the call.
 */

/** What "Keep them" sends for a show: Rx's marks in the order of their numbers, then the picture label it lit (numbered after them). */
export function marksToKeep(s: Show): HighlightMark[] {
  const marks = s.marks.map((m): HighlightMark => ({ n: m.n, anchor: anchorOf(m), ...(m.label.trim() ? { label: m.label.slice(0, 200) } : {}) }));
  const n = labelNumber(s);
  if (s.media?.kind !== 'label' || n === null) return marks;
  return [...marks, { n, anchor: { block: s.media.block, part: s.media.label }, label: s.media.text.slice(0, 200) }];
}

/** The number the lit label is sent under: it is not one of Rx's marks. Null when the show lit no label. */
export const labelNumber = (s: Show): number | null => (s.media?.kind === 'label' ? Math.max(0, ...s.marks.map((m) => m.n)) + 1 : null);

/** The lit label of a show: the number it is sent under, and its name in a line ("label 2", its number on the picture; "the label" when the picture no longer has it). */
export interface SentLabel {
  n: number;
  name: string;
}
export function sentLabel(s: Show): SentLabel | null {
  const n = labelNumber(s);
  if (s.media?.kind !== 'label' || n === null) return null;
  return { n, name: s.media.n === null ? 'the label' : `label ${s.media.n}` };
}

const place = (a: RxAnchor): string => JSON.stringify([a.block, a.part ?? null, a.cell ?? null, a.range ?? null]);
/** Every mark of the show is one of the doctor's highlights that the note draws: there is nothing left to keep. */
export function allKept(s: Show, kept: readonly RxAnchor[]): boolean {
  const have = new Set(kept.map(place));
  const marks = marksToKeep(s);
  return marks.length > 0 && marks.every((m) => have.has(place(m.anchor)));
}

/** One call: its id, and the body sent with it. "Try again" sends both again as they are. */
export interface Batch {
  id: string;
  body: KeepHighlightsBody;
}

export const batchOf = (id: string, topic: string, version: number, s: Show): Batch => ({ id, body: { topic, version, origin: { by: 'rx', turn: s.turn }, marks: marksToKeep(s) } });

/** Why nothing was kept. `again`: the call may never have arrived, so "Try again" sends the same call. */
export type KeepFault = 'offline' | 'fault' | 'full' | 'changed' | 'gone' | 'refused';

/** What the server's answer means. */
export type Reply =
  /** Something was kept. `added`: the highlights this call made (Undo takes back only these). `left`: the numbers not kept; `full`: every one of them for want of room. */
  | { kind: 'kept'; highlights: Highlight[]; added: string[]; sent: number; left: number[]; full: boolean }
  /** Every mark was the doctor's highlight already. */
  | { kind: 'had'; highlights: Highlight[] }
  | { kind: 'none'; fault: Extract<KeepFault, 'full' | 'changed' | 'refused'> }
  /** Both lists empty: the call was undone, or what it kept was removed since. Not an error: the row offers "Keep them" again. */
  | { kind: 'undone' };

/** Reads an answer against what was sent. A mark in neither list was not kept. */
export function replyOf(sent: readonly HighlightMark[], res: KeepHighlightsResponse): Reply {
  const ns = new Set(sent.map((m) => m.n));
  const kept = res.kept.filter((k) => ns.has(k.n));
  if (kept.length === 0 && res.dropped.length === 0) return { kind: 'undone' };
  const why = new Map<number, HighlightDrop>(res.dropped.map((d) => [d.n, d.reason]));
  const left = sent.map((m) => m.n).filter((n) => !kept.some((k) => k.n === n));
  const every = (reason: HighlightDrop) => left.length > 0 && left.every((n) => why.get(n) === reason);
  if (kept.length === 0) return { kind: 'none', fault: every('limit') ? 'full' : every('noteChanged') ? 'changed' : 'refused' };
  const highlights = kept.map((k) => k.highlight);
  const added = kept.filter((k) => !k.already).map((k) => k.highlight.id);
  if (left.length === 0 && added.length === 0) return { kind: 'had', highlights };
  return { kind: 'kept', highlights, added, sent: sent.length, left, full: every('limit') };
}

/**
 * What a failed call means. With no answer (no network, a timeout, a server fault, too many changes in a minute) the
 * same call may be sent again; a refusal spends its id.
 */
export function faultOf(e: { code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE'; status: number }, online: boolean): { fault: KeepFault; again: boolean } {
  if (e.code === 'NETWORK') return { fault: online ? 'fault' : 'offline', again: true };
  if (e.code === 'TIMEOUT' || e.code === 'BAD_RESPONSE' || e.code === 'RATE_LIMITED' || e.code === 'UNAUTHENTICATED' || e.status >= 500) return { fault: 'fault', again: true };
  if (e.code === 'NOT_FOUND') return { fault: 'gone', again: false };
  return { fault: 'refused', again: false };
}

/** Where a keep stands for the show on screen. */
export type KeepState =
  | { at: 'offer' }
  | { at: 'keeping' }
  /** `left`: Rx's numbers that were not kept (`label`: the lit label is one of them, by its name); empty: every mark is kept. */
  | { at: 'kept'; left: number[]; label: string | null; full: boolean }
  | { at: 'had' }
  | { at: 'failed'; fault: KeepFault; again: boolean }
  | { at: 'notUndone' };

export interface KeepLine {
  at: KeepState['at'];
  /** Said first, in bold: "Not kept:", "Not kept.", "Not undone." Null on a quiet line. */
  lead: string | null;
  text: string;
  /** Amber: something was not kept or not undone. Otherwise the strip's quiet grey. */
  amber: boolean;
  /** `marks`: the note is full, and My marks is where room is made. */
  link: 'keep' | 'again' | 'undo' | 'marks' | null;
  /** Every mark is kept: the one-row strip shows a quiet "Kept" with a tick where the link stood. */
  done: boolean;
}

export const FAULTS: Record<KeepFault, string> = {
  offline: 'You’re offline.',
  fault: 'Something went wrong.',
  full: 'This note is full.',
  changed: 'This note was updated.',
  gone: 'This note was taken down.',
  refused: 'These marks can’t be saved.',
};

const list = (words: readonly string[]): string => (words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

/** "mark 3", "marks 2 and 3", "marks 2, 3 and 5"; the picture's label goes last, by its own name ("label 2"). */
export function namesOf(ns: readonly number[], label: string | null): string {
  const numbers = [...ns].sort((a, b) => a - b).map(String);
  const marks = numbers.length === 0 ? [] : [`${numbers.length === 1 ? 'mark' : 'marks'} ${list(numbers)}`];
  return list([...marks, ...(label ? [label] : [])]);
}

/** The strip's last line, and the link that stands where "Keep them" stood. */
export function lineOf(s: KeepState): KeepLine {
  switch (s.at) {
    case 'offer':
      return { at: s.at, lead: null, text: 'Marks go when you finish.', amber: false, link: 'keep', done: false };
    case 'keeping':
      return { at: s.at, lead: null, text: 'Keeping your marks…', amber: false, link: null, done: false };
    case 'had':
      return { at: s.at, lead: null, text: 'These are already your highlights.', amber: false, link: null, done: false };
    case 'kept': {
      const many = s.left.length + (s.label ? 1 : 0);
      if (many === 0) return { at: s.at, lead: null, text: 'Kept marks stay when you finish.', amber: false, link: null, done: true };
      return { at: s.at, lead: 'Not kept:', text: `${namesOf(s.left, s.label)}. ${s.full ? FAULTS.full : many === 1 ? 'It goes when you finish.' : 'They go when you finish.'}`, amber: true, link: s.full ? 'marks' : null, done: false };
    }
    case 'failed':
      return { at: s.at, lead: 'Not kept.', text: FAULTS[s.fault], amber: true, link: s.again ? 'again' : s.fault === 'full' ? 'marks' : null, done: false };
    case 'notUndone':
      return { at: s.at, lead: 'Not undone.', text: 'The marks are still kept.', amber: true, link: 'undo', done: false };
  }
}

/** The line as it is read out. */
export const spokenLine = (l: KeepLine): string => (l.lead ? `${l.lead} ${l.text}` : l.text);

/**
 * What the row shows: the state of the last call, read against the highlights the note draws. A show whose marks are
 * all kept already (kept earlier, and shown again) says so and offers nothing; "already your highlights" is true only
 * while they are.
 */
export function shownState(s: KeepState, all: boolean): KeepState {
  if (all && s.at === 'offer') return { at: 'kept', left: [], label: null, full: false };
  if (!all && s.at === 'had') return { at: 'offer' };
  return s;
}

/**
 * A mark was removed in My marks, so the note has room again: a row that said "This note is full." offers "Keep them"
 * for the marks that were left out (a new call; what is already kept answers as kept).
 */
export const afterRoom = (s: KeepState): KeepState => ((s.at === 'kept' && s.full && s.left.length + (s.label ? 1 : 0) > 0) || (s.at === 'failed' && s.fault === 'full') ? { at: 'offer' } : s);

/** The state after an answer. `label`: the lit label that was sent, when there is one. */
export function stateOf(r: Reply, label: SentLabel | null): KeepState {
  if (r.kind === 'undone') return { at: 'offer' };
  if (r.kind === 'had') return { at: 'had' };
  if (r.kind === 'none') return { at: 'failed', fault: r.fault, again: false };
  return { at: 'kept', left: r.left.filter((n) => n !== label?.n), label: label && r.left.includes(label.n) ? label.name : null, full: r.full };
}

/** The dark toast: how many were kept, "of" how many when some were not. Undo is offered when this call added at least one. */
export function toastOf(r: Reply): { text: string; undo: boolean } | null {
  if (r.kind !== 'kept') return null;
  const n = r.highlights.length;
  const text = r.left.length > 0 ? `${n} of ${r.sent} marks kept.` : `${n} ${n === 1 ? 'mark' : 'marks'} kept.`;
  return { text, undo: r.added.length > 0 };
}

/** The floating strip's words where there is no strip of Rx's left to carry the line (Rx was done first). */
export const FLOAT = { notKept: { lead: 'Not kept.', text: FAULTS.fault }, notUndone: { lead: 'Not undone.', text: 'The marks are still kept.' } } as const;
