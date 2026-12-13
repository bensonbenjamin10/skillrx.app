import type { RxAsk, RxPart } from '@skillrx/contracts';
import type { Picked } from './anchor';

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

export interface Conversation {
  picked: Picked;
  /** The opening questions; null while they are on their way. */
  openers: string[] | null;
  turns: Turn[];
  draft: string;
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

/** A new turn at the end. A turn that failed is replaced by it: "Try again" is a new ask, not a second bubble. */
export function withTurn(c: Conversation, t: Turn): Conversation {
  const last = c.turns[c.turns.length - 1];
  return { ...c, draft: '', turns: [...(last?.failure ? c.turns.slice(0, -1) : c.turns), t] };
}

export function settled(c: Conversation, askId: string, patch: Partial<Pick<Turn, 'ask' | 'failure'>>): Conversation {
  return { ...c, turns: c.turns.map((t) => (t.askId === askId ? { ...t, ...patch } : t)) };
}

/** Stop: the turn goes and its question is back in the composer, to change or ask again. */
export function stopped(c: Conversation, askId: string): Conversation {
  const t = c.turns.find((x) => x.askId === askId);
  return t ? { ...c, draft: t.question, turns: c.turns.filter((x) => x !== t) } : c;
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
    disabled: !online || kept || view === 'changed' || view === 'reading',
    placeholder: c.turns.some(answered) ? 'Ask a follow-up…' : 'Ask about this…',
  };
}

/** One section is ticked off each this long while Rx reads; the last waits for the answer. */
export const TICK_MS = 900;
export const ticked = (sections: number, elapsedMs: number): number => Math.max(0, Math.min(sections - 1, Math.floor(elapsedMs / TICK_MS)));

/** The header's second line: what Rx is doing now, in words (never by motion alone). */
export function headerLine(c: Conversation, now: number): string {
  const last = c.turns[c.turns.length - 1];
  if (!pending(last)) return 'Answers only from your notes';
  const reading = last!.ask?.reading ?? [];
  const at = reading[ticked(reading.length, now - last!.startedAt)];
  return at ? `Reading: ${at.section}` : 'Reading your note…';
}

/** 72 → "1:12". */
export const clock = (sec: number): string => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** A part that points at the note's picture or video, in words, until Rx shows it in the note itself. */
export function partInWords(p: Extract<RxPart, { type: 'label' | 'clip' }>): string {
  if (p.type === 'label') return p.text;
  return `${p.title} · ${p.chapter ? `Chapter ${p.chapter.number} · ` : ''}${clock(p.from)} to ${clock(p.to)}`;
}
