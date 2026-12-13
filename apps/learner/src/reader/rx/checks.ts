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
  /** When it was opened: it is drawn among the turns by this (a turn's `startedAt`). */
  at: number;
  /**
   * The pick sent from this card in this try (its attempt id); null before one, and again after "Try again". The card
   * shows only what became of its own pick: the same question answered elsewhere (the note's own card, another check)
   * is not this card's answer.
   */
  mine: string | null;
  /** The server's verdict on `mine`, kept once it lands: it stays when the question is answered again elsewhere. */
  result: Answer | null;
  /** A pick was sent from this card: it stays in the conversation when the action is undone. */
  sent: boolean;
  /** "Why?" was tapped: the answer and the note's reasons are shown. */
  why: boolean;
  /** How many times "Try again" was tapped; each is a fresh card. */
  tries: number;
}

export const SAID = { opening: 'Check me on this', answer: 'Check me' } as const;

/** A new check at the end. An unanswered card of the same question goes: the doctor asked for it again. */
export function withCheck(c: Conversation, check: Pick<Check, 'id' | 'questionId' | 'said' | 'at'>): Conversation {
  const kept = c.checks.filter((k) => k.sent || k.questionId !== check.questionId);
  return { ...c, checks: [...kept, { ...check, mine: null, result: null, sent: false, why: false, tries: 0 }] };
}

/** Closing a check (the action's inverse): only one the doctor has not answered goes. */
export function withoutCheck(c: Conversation, id: string): Conversation {
  return { ...c, checks: c.checks.filter((k) => k.id !== id || k.sent) };
}

export function checkSet(c: Conversation, id: string, patch: Partial<Pick<Check, 'why' | 'result'>>): Conversation {
  return { ...c, checks: c.checks.map((k) => (k.id === id ? { ...k, ...patch } : k)) };
}

/** The doctor's pick goes out from this card as the attempt `mine`. */
export function checkSent(c: Conversation, id: string, mine: string): Conversation {
  return { ...c, checks: c.checks.map((k) => (k.id === id ? { ...k, mine, result: null, sent: true } : k)) };
}

/** "Try again": the same question, fresh. */
export function checkAgain(c: Conversation, id: string): Conversation {
  return { ...c, checks: c.checks.map((k) => (k.id === id ? { ...k, mine: null, result: null, why: false, tries: k.tries + 1 } : k)) };
}

/**
 * The answer a check's card shows: what became of its own pick. `live` is the reader's latest answer to the question;
 * while it is this card's attempt the card follows it (on its way, failed, graded). Once the question has been
 * answered again elsewhere, the card keeps the verdict it had (`result`). A pick that was dropped before a verdict
 * (refused at the free limit, or lost to another pick already on its way) leaves the question open.
 */
export function ownAnswer(check: Check, live: Answer | undefined): Answer | undefined {
  if (!check.mine) return undefined;
  if (live?.attemptId === check.mine) return live;
  return check.result ?? undefined;
}

/** The checks whose verdict has landed and is not yet kept: `[check id, verdict]`, for `checkSet(…, { result })`. */
export function landed(checks: readonly Check[], liveOf: (questionId: string) => Answer | undefined): [string, Answer][] {
  return checks.flatMap((k): [string, Answer][] => {
    const live = k.mine && !k.result ? liveOf(k.questionId) : undefined;
    return live && live.attemptId === k.mine && live.status === 'done' ? [[k.id, live]] : [];
  });
}

export type Item = { kind: 'turn'; id: string; at: number; turn: Turn } | { kind: 'check'; id: string; at: number; check: Check };

/**
 * The conversation in the order it happened: turns and checks by when each began. A turn that was stopped, or one
 * that failed and was asked again, leaves or moves by its own time; a check never moves under a later question.
 */
export function itemsOf(c: Conversation): Item[] {
  const turns = c.turns.map((turn): Item => ({ kind: 'turn', id: turn.askId, at: turn.startedAt, turn }));
  const checks = c.checks.map((check): Item => ({ kind: 'check', id: check.id, at: check.at, check }));
  // Stable: at the same instant a turn comes before a check, and each kind keeps its own order.
  return [...turns, ...checks].sort((a, b) => a.at - b.at);
}

/** Rx's answer is the last thing in the conversation: its "Ask next" still follows from it. */
export const endsWithTurn = (c: Conversation): boolean => itemsOf(c).at(-1)?.kind !== 'check';

/** open: not answered in this try. Then the pick on its way, kept on the device after a failed send, and the server's verdict. */
export type CheckView = 'open' | 'sending' | 'failed' | 'right' | 'wrong' | 'why';

/** What a check's card shows: `own` is what became of this card's own pick (`ownAnswer`). */
export function checkView(check: Check, own: Answer | undefined): CheckView {
  if (!own) return 'open';
  if (own.status !== 'done') return own.status;
  return own.correct ? 'right' : check.why ? 'why' : 'wrong';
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
