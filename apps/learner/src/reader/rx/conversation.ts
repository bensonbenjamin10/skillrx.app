import type { RxAsk, RxPart } from '@skillrx/contracts';
import type { Picked } from './anchor';
import type { Check } from './checks';

/**
 * One conversation with Rx about a selected line (boards "Ask Rx, richer"): the turns, what each shows, and what the
 * composer holds. Pure; `useAskRx` keeps it and talks to the server, which alone answers, counts and stops.
 */

/** Why an ask has no answer: Rx slow or down, the day's answers used, or the line no longer in the note. */
export type Failure = 'busy' | 'limit' | 'gone';

export interface Turn {
  askId: string;
  question: string;
  /** Null until the server has taken the ask. */
  ask: RxAsk | null;
  failure: Failure | null;
  startedAt: number;
}

/** What any conversation with Rx keeps: the reader's about a selected line, and Search's about her searched words (`search/`). */
export interface Thread {
  turns: Turn[];
  draft: string;
  /** The server said that the day's answers are used (`left` 0). */
  spent: boolean;
}

export interface Conversation extends Thread {
  picked: Picked;
  /** The opening questions; null while they are on their way. */
  openers: string[] | null;
  /** A question of the note that teaches the selected line ("Check me on this"); null: none to offer. */
  check: { questionId: string; block: string | null } | null;
  /** The checks opened in this conversation, among the turns (`checks.ts`). */
  checks: Check[];
}

export type TurnView = 'reading' | 'answer' | 'changed' | 'notInNote' | Failure;

/**
 * What a turn shows. `changed`: the note was republished since Rx answered, or since the reader opened it (the
 * answer's version is not the one on screen), so its marks no longer point at these lines; or it was withdrawn.
 */
export function viewOf(t: Turn, noteVersion: number): TurnView {
  if (t.failure) return t.failure;
  const a = t.ask;
  if (!a || a.state === 'reading') return 'reading';
  if (a.state === 'unavailable') return a.noteChanged ? 'changed' : 'busy';
  if (a.noteChanged || (a.version !== null && a.version !== noteVersion)) return 'changed';
  return a.state === 'notInNote' ? 'notInNote' : 'answer';
}

export const pending = (t: Turn | undefined): boolean => !!t && !t.failure && (!t.ask || t.ask.state === 'reading');
/** Rx answered this turn, or said what the note does not give. */
export const answered = (t: Turn): boolean => !t.failure && (t.ask?.state === 'answer' || t.ask?.state === 'notInNote');

/** The earlier ask a new question follows up: the last one Rx answered (a failed or stopped turn is passed over). */
export const parentOf = (turns: readonly Turn[]): string | undefined => [...turns].reverse().find(answered)?.askId;

/** Rx could not be asked this turn (the app's failure, or the server's "unavailable"): the next ask takes its place. */
const failed = (t: Turn | undefined): boolean => !!t && (!!t.failure || (t.ask?.state === 'unavailable' && !t.ask.noteChanged));

/**
 * A new turn at the end. A turn that failed is replaced by it: "Try again" is a new ask, not a second bubble. What the
 * doctor had half typed stays in the composer unless it is what was asked (a tapped suggestion does not eat it).
 */
export function withTurn<C extends Thread>(c: C, t: Turn): C {
  const last = c.turns[c.turns.length - 1];
  return { ...c, draft: c.draft.trim() === t.question ? '' : c.draft, turns: [...(failed(last) ? c.turns.slice(0, -1) : c.turns), t] };
}

export function settled<C extends Thread>(c: C, askId: string, patch: Partial<Pick<Turn, 'ask' | 'failure'>>): C {
  return { ...c, turns: c.turns.map((t) => (t.askId === askId ? { ...t, ...patch } : t)) };
}

/** Stop: the turn goes and its question is back in the composer, to change or ask again (words half typed are kept instead). */
export function stopped<C extends Thread>(c: C, askId: string): C {
  const t = c.turns.find((x) => x.askId === askId);
  return t ? { ...c, draft: c.draft.trim() ? c.draft : t.question, turns: c.turns.filter((x) => x !== t) } : c;
}

export interface ComposerState {
  value: string;
  disabled: boolean;
  placeholder: string;
}

/**
 * The composer: off while Rx cannot be asked (offline, busy, the day used, the line or the note gone), holding what the
 * doctor typed ("What you typed is kept."). A follow-up is offered once Rx has answered.
 */
export function composerOf(c: Conversation, noteVersion: number, online: boolean): ComposerState {
  const last = c.turns[c.turns.length - 1];
  const view = last ? viewOf(last, noteVersion) : null;
  const kept = view === 'busy' || view === 'limit' || view === 'gone';
  return {
    value: kept ? last!.question : c.draft,
    disabled: !online || kept || view === 'changed' || view === 'reading' || c.spent,
    placeholder: c.turns.some(answered) || c.checks.length > 0 ? 'Ask a follow-up…' : 'Ask about this…',
  };
}

/** One section is ticked off each this long while Rx reads; the last waits for the answer. */
export const TICK_MS = 900;
export const ticked = (sections: number, elapsedMs: number): number => Math.max(0, Math.min(sections - 1, Math.floor(elapsedMs / TICK_MS)));

/**
 * The header's second line: what Rx is doing now, in words (never by motion alone). `marks`: how many marks of the last
 * answer are in the note, where the answer covers or sits under the note (a phone, a tablet held upright): the line
 * then says so, and that a number can be tapped. `notes`: asked of all her notes (from Search), not of one.
 */
export function headerLine(c: Pick<Thread, 'turns'>, now: number, marks = 0, notes = false): string {
  const last = c.turns[c.turns.length - 1];
  if (!pending(last)) return marks > 0 ? `${marks} ${marks === 1 ? 'mark' : 'marks'} in your note · tap a number` : 'Answers only from your notes';
  const reading = last!.ask?.reading ?? [];
  const at = reading[ticked(reading.length, now - last!.startedAt)];
  return at ? `Reading: ${at.section}` : notes ? 'Reading your notes…' : 'Reading your note…';
}

/** The words of each way a turn ends without an answer (boards Rx2States). */
export const SAYS = {
  busy: 'Rx is busy. Try again in a minute.',
  limit: 'That’s your 30 Rx answers for today. More tomorrow.',
  gone: 'That line isn’t in the note any more. Select a line and ask again.',
  changed: 'This note was updated since I answered, so I can’t mark the lines any more.',
  changedUnread: 'This note was updated while Rx was reading it.',
} as const;

/**
 * What a screen reader is told, in one line, as the conversation moves: what Rx is reading, then how the turn ended
 * (the answer's lead, what the note does not give, or why there is no answer). Empty before the first ask.
 */
export function spokenLine(c: Conversation, noteVersion: number, now: number): string {
  const last = c.turns[c.turns.length - 1];
  if (!last) return c.spent ? SAYS.limit : '';
  if (pending(last)) return headerLine(c, now);
  const view = viewOf(last, noteVersion);
  if (view === 'answer') return last.ask!.answer?.lead ?? '';
  if (view === 'notInNote') return last.ask!.notInNote?.missing ?? '';
  if (view === 'changed') return last.ask?.answer ? SAYS.changed : SAYS.changedUnread;
  return view === 'reading' ? '' : SAYS[view];
}

/** 72 → "1:12". */
export const clock = (sec: number): string => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** A part that points at the note's picture or video, in words, until Rx shows it in the note itself. */
export function partInWords(p: Extract<RxPart, { type: 'label' | 'clip' }>): string {
  if (p.type === 'label') return p.text;
  return `${p.title} · ${p.chapter ? `Chapter ${p.chapter.number} · ` : ''}${clock(p.from)} to ${clock(p.to)}`;
}
