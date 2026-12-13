import type { Action, Confidence, OptionKey, Question, RxAnchor } from '@skillrx/contracts';
import { useEffect, useMemo, useRef } from 'react';
import type { Answer } from '../useAnswers';
import type { ReaderActions } from '../useReaderActions';
import { newAttemptId } from '../model';
import { checkAgain, checkSent, checkSet, landed, ownAnswer, SAID, withCheck, withoutCheck, type Check } from './checks';
import type { Conversation } from './conversation';

/** The note's questions and the doctor's answers to them, as the reader holds them (`useAnswers`, phase "note"). */
export interface CheckData {
  question: (id: string) => Question | undefined;
  answerOf: (id: string) => Answer | undefined;
  /** Sends the pick as the attempt `attemptId`. */
  answer: (id: string, chosen: OptionKey, confidence: Confidence, attemptId: string) => void;
  retry: (id: string) => void;
}

/** A question the server offers for "Check me": its id, and the block it sits at in the note (null: not placed). */
export type Offer = NonNullable<Conversation['check']>;

/** "Check me" as Ask Rx's conversation uses it. */
export interface RxChecks {
  /** Whether the offer can be taken up now: the note has the question where this doctor may read it. */
  can: (offer: Offer | null | undefined) => offer is Offer;
  /** Opens the check (`check.run`): by the doctor's own ask (`turn` null), or from the answer of Rx's that offered it. */
  start: (offer: Offer, turn: string | null) => void;
  question: CheckData['question'];
  /** What became of this card's own pick (`ownAnswer`). */
  answerOf: (check: Check) => Answer | undefined;
  /** The doctor's pick, with how sure they are: sent by the ordinary answer route. Rx never answers. */
  pick: (check: Check, chosen: OptionKey, confidence: Confidence) => void;
  retry: (check: Check) => void;
  why: (check: Check) => void;
  again: (check: Check) => void;
}

interface Args {
  actions: ReaderActions;
  /** The line Ask Rx is open on: where a check that is not placed in the note is said to be. */
  anchor: RxAnchor | null;
  change: (to: (c: Conversation) => Conversation) => void;
  data: CheckData;
  /** The checks of the open conversation. */
  open: readonly Check[];
  /** A check is about to open: whatever Rx is showing in the note ends first (one thing at a time). */
  onStart: () => void;
}

/**
 * "Check me" in Ask Rx (R1-21 slice 5): a question of the note is opened by the `check.run` action, which reaches the
 * conversation through the reader's `checkPort`; what the card then does to itself (a pick, "Why?", "Try again") is
 * the conversation's own state. The answer goes by the reader's answer route and the server alone grades it.
 */
export function useRxChecks({ actions, anchor, change, data, open, onStart }: Args): RxChecks {
  const { dispatcher, checkPort } = actions;
  const live = useRef({ data, anchor, onStart });
  live.current = { data, anchor, onStart };

  useEffect(() => {
    checkPort.current = {
      open: ({ id, questionId, turn }) => change((c) => withCheck(c, { id, questionId, said: turn ? SAID.answer : SAID.opening, at: Date.now() })),
      close: (id) => change((c) => withoutCheck(c, id)),
    };
    return () => void (checkPort.current = null);
  }, [checkPort, change]);

  // A verdict that has landed is kept on its card: it stays when the question is answered again elsewhere.
  useEffect(() => {
    const news = landed(open, data.answerOf);
    if (news.length > 0) change((c) => news.reduce((all, [id, result]) => checkSet(all, id, { result }), c));
  }, [open, data, change]);

  return useMemo<RxChecks>(() => {
    const action = (offer: Offer): Action | null => {
      const block = offer.block ?? live.current.anchor?.block;
      return block ? { name: 'check.run', input: { questionId: offer.questionId, anchor: { block } } } : null;
    };
    return {
      can: (offer): offer is Offer => {
        const a = offer ? action(offer) : null;
        return !!a && dispatcher.check(a, { by: 'doctor' }) === null;
      },
      start: (offer, turn) => {
        const a = action(offer);
        if (!a) return;
        live.current.onStart();
        dispatcher.dispatch(a, turn ? { by: 'rx', turn } : { by: 'doctor' });
      },
      question: (id) => live.current.data.question(id),
      answerOf: (check) => ownAnswer(check, live.current.data.answerOf(check.questionId)),
      pick: (check, chosen, confidence) => {
        const mine = newAttemptId();
        change((c) => checkSent(c, check.id, mine));
        live.current.data.answer(check.questionId, chosen, confidence, mine);
      },
      retry: (check) => live.current.data.retry(check.questionId),
      why: (check) => change((c) => checkSet(c, check.id, { why: true })),
      again: (check) => change((c) => checkAgain(c, check.id)),
    };
  }, [dispatcher, change]);
}
