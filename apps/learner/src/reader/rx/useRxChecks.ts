import type { Action, Confidence, OptionKey, Question, RxAnchor } from '@skillrx/contracts';
import { useEffect, useMemo, useRef } from 'react';
import type { Answer } from '../useAnswers';
import type { ReaderActions } from '../useReaderActions';
import { answerId, checkAgain, checkSet, SAID, withCheck, withoutCheck, type Check } from './checks';
import type { Conversation } from './conversation';

/** The note's questions and the doctor's answers to them, as the reader holds them (`useAnswers`, phase "note"). */
export interface CheckData {
  question: (id: string) => Question | undefined;
  answerOf: (id: string) => Answer | undefined;
  answer: (id: string, chosen: OptionKey, confidence: Confidence) => void;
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
  answerOf: CheckData['answerOf'];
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
}

/**
 * "Check me" in Ask Rx (R1-21 slice 5): a question of the note is opened by the `check.run` action, which reaches the
 * conversation through the reader's `checkPort`; what the card then does to itself (a pick, "Why?", "Try again") is
 * the conversation's own state. The answer goes by the reader's answer route and the server alone grades it.
 */
export function useRxChecks({ actions, anchor, change, data }: Args): RxChecks {
  const { dispatcher, checkPort } = actions;
  const live = useRef({ data, anchor });
  live.current = { data, anchor };

  useEffect(() => {
    checkPort.current = {
      open: ({ id, questionId, turn }) => {
        const base = answerId(live.current.data.answerOf(questionId));
        change((c) => withCheck(c, { id, questionId, said: turn ? SAID.answer : SAID.opening, base }));
      },
      close: (id) => change((c) => withoutCheck(c, id)),
    };
    return () => void (checkPort.current = null);
  }, [checkPort, change]);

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
        if (a) dispatcher.dispatch(a, turn ? { by: 'rx', turn } : { by: 'doctor' });
      },
      question: (id) => live.current.data.question(id),
      answerOf: (id) => live.current.data.answerOf(id),
      pick: (check, chosen, confidence) => {
        change((c) => checkSet(c, check.id, { sent: true }));
        live.current.data.answer(check.questionId, chosen, confidence);
      },
      retry: (check) => live.current.data.retry(check.questionId),
      why: (check) => change((c) => checkSet(c, check.id, { why: true })),
      again: (check) => change((c) => checkAgain(c, check.id, answerId(live.current.data.answerOf(check.questionId)))),
    };
  }, [dispatcher, change]);
}
