import type { OptionKey, Question } from '@skillrx/contracts';
import { plain } from '../model';
import type { OptionState } from '../OptionRow';
import { optionState } from '../options';
import type { Answer } from '../useAnswers';
import type { Conversation, Turn } from './conversation';

/**
 * "Check me" in Ask Rx's conversation (boards Rx2CheckPhone, Rx2CheckTablet, Rx2States2): a question of the note, put
 * in front of the doctor by the `check.run` action. Pure. Rx never answers it: the doctor's pick goes through the
 * ordinary answer route, and the server alone says whether it was right.
 */
export interface Check {
  /** The action event that opened it (ADR-0009): undoing that event closes it while it is unanswered. */
  id: string;
  questionId: string;
  /** What the doctor tapped, as their side of the conversation. */
  said: string;
  /** It is drawn after this many turns. */
  after: number;
  /**
   * The doctor's answer to this question as this try began (its attempt id; null: none). The card shows a fresh
   * question until a newer answer is there, whatever was answered earlier in the note.
   */
  base: string | null;
  /** A pick was sent from this card: it stays in the conversation when the action is undone. */
  sent: boolean;
  /** "Why?" was tapped: the answer and the note's reasons are shown. */
  why: boolean;
  /** How many times "Try again" was tapped; each is a fresh card. */
  tries: number;
}

export const SAID = { opening: 'Check me on this', answer: 'Check me' } as const;

/** The identity of an answer, for `base`: an answer read back from the server has no attempt id, and is still an answer. */
export const answerId = (a: Answer | undefined): string | null => (a ? a.attemptId : null);

/** A new check at the end. An unanswered card of the same question goes: the doctor asked for it again. */
export function withCheck(c: Conversation, check: Pick<Check, 'id' | 'questionId' | 'said' | 'base'>): Conversation {
  const kept = c.checks.filter((k) => k.sent || k.questionId !== check.questionId);
  return { ...c, checks: [...kept, { ...check, after: c.turns.length, sent: false, why: false, tries: 0 }] };
}

/** Closing a check (the action's inverse): only one the doctor has not answered goes. */
export function withoutCheck(c: Conversation, id: string): Conversation {
  return { ...c, checks: c.checks.filter((k) => k.id !== id || k.sent) };
}

export function checkSet(c: Conversation, id: string, patch: Partial<Pick<Check, 'sent' | 'why'>>): Conversation {
  return { ...c, checks: c.checks.map((k) => (k.id === id ? { ...k, ...patch } : k)) };
}

/** "Try again": the same question, fresh, from the answer there is now (`base`). */
export function checkAgain(c: Conversation, id: string, base: string | null): Conversation {
  return { ...c, checks: c.checks.map((k) => (k.id === id ? { ...k, base, why: false, tries: k.tries + 1 } : k)) };
}

export type Item = { kind: 'turn'; id: string; turn: Turn } | { kind: 'check'; id: string; check: Check };

/** The conversation in the order it is drawn: each check after the turns that were there when it was opened. */
export function itemsOf(c: Conversation): Item[] {
  const out: Item[] = [];
  const checksAt = (n: number, last: boolean) => c.checks.filter((k) => (last ? k.after >= n : k.after === n)).forEach((check) => out.push({ kind: 'check', id: check.id, check }));
  c.turns.forEach((turn, i) => {
    checksAt(i, false);
    out.push({ kind: 'turn', id: turn.askId, turn });
  });
  checksAt(c.turns.length, true);
  return out;
}

/** open: not answered in this try. Then the pick on its way, kept on the device after a failed send, and the server's verdict. */
export type CheckView = 'open' | 'sending' | 'failed' | 'right' | 'wrong' | 'why';

/** What a check's card shows: `answer` is the doctor's latest answer to its question (the reader's own record). */
export function checkView(check: Check, answer: Answer | undefined): CheckView {
  // A pick refused at the free limit is dropped by the reader: the question is open again.
  if (!answer || answer.attemptId === check.base) return 'open';
  if (answer.status !== 'done') return answer.status;
  return answer.correct ? 'right' : check.why ? 'why' : 'wrong';
}

/**
 * How an option shows in the card. A wrong pick shows only itself as wrong: the right option stays unmarked until the
 * doctor asks "Why?" (they may try again first).
 */
export function checkOption(view: CheckView, k: OptionKey, answer: Answer | undefined, picked: OptionKey | null, noteKey: OptionKey): OptionState {
  if (view === 'open') return picked === k ? 'picked' : 'idle';
  if (view === 'sending' || view === 'failed') return answer?.chosen === k ? 'picked' : 'idle';
  if (view === 'wrong') return answer?.chosen === k ? 'wrongPick' : 'other';
  return optionState(k, answer, null, noteKey);
}

/** The option the server says is right (or, for an answer read back from another device, the note's own key), in words. */
export function rightOption(q: Question, answer: Answer | undefined): string {
  const key = answer?.correctOption ?? (answer?.correct ? answer.chosen : q.correct);
  const text = plain(q.options.find((o) => o.key === key)?.text ?? []).trim();
  return text.replace(/[.\s]+$/, '');
}

/** The verdict in words (boards Rx2CheckPhone, Rx2States2). A wrong pick is not told the answer until the doctor asks why. */
export const VERDICT = {
  right: (q: Question, a: Answer | undefined) => `Right. ${rightOption(q, a)}.`,
  wrong: 'Not quite.',
  wrongNext: 'Have another look, or see why.',
  why: (q: Question, a: Answer | undefined) => `It’s ${rightOption(q, a)}.`,
} as const;
