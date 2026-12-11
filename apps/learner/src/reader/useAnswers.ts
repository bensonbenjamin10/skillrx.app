import type { AttemptPhase, BlockMark, Confidence, OptionKey, TopicLearningState } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { isMeterLimit } from '../meter/model';
import { useSession } from '../session/context';
import { newAttemptId } from './model';

/** One answer on this device: sent, waiting for the server, or kept here after a failed send. */
export interface Answer {
  attemptId: string;
  chosen: OptionKey;
  confidence: Confidence;
  status: 'sending' | 'failed' | 'done';
  /** The server's verdict; the app never decides it. */
  correct?: boolean;
  correctOption?: OptionKey;
}

export const answerKey = (phase: AttemptPhase, questionId: string): string => `${phase}:${questionId}`;

/**
 * The doctor's answers in this topic. A pick is kept on the device until the server has recorded and graded it; a
 * failed send keeps its attempt id, so "Try again" can never record it twice. A refusal at the meter's limit is not a
 * failure: the pick is dropped and `onLimit` shows the limit and the plans.
 */
export function useAnswers(slug: string, initial: TopicLearningState, onLimit: () => void) {
  const { client } = useSession();
  const limited = useRef(onLimit);
  limited.current = onLimit;
  const [answers, setAnswers] = useState<Record<string, Answer>>(() =>
    Object.fromEntries(
      initial.attempts.map((a) => [answerKey(a.phase, a.questionId), { attemptId: '', chosen: a.chosen, confidence: a.confidence, status: 'done' as const, correct: a.correct }]),
    ),
  );
  const [marks, setMarks] = useState<BlockMark[]>(initial.marks);
  const [misses, setMisses] = useState<Record<string, number>>(initial.misses);
  const inFlight = useRef(new Set<string>());

  const send = useCallback(
    async (phase: AttemptPhase, questionId: string, a: Answer): Promise<boolean> => {
      const k = answerKey(phase, questionId);
      if (inFlight.current.has(k)) return false;
      inFlight.current.add(k);
      setAnswers((all) => ({ ...all, [k]: { ...a, status: 'sending' } }));
      try {
        const r = await client.learning.postAttempt({ slug }, { attemptId: a.attemptId, questionId, phase, chosen: a.chosen, confidence: a.confidence });
        // A practice retry is shown as answered; the server's counted answer decides the marks.
        setAnswers((all) => ({ ...all, [k]: { ...a, status: 'done', correct: r.attempt.correct, correctOption: r.correctOption } }));
        setMarks(r.marks);
        setMisses((m) => ({ ...m, [questionId]: r.misses }));
        return true;
      } catch (e: unknown) {
        if (isMeterLimit(e)) {
          // Today's free time is used up: not a failure to retry. The pick goes back, and the reader shows the limit.
          setAnswers((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== k)));
          limited.current();
        } else setAnswers((all) => ({ ...all, [k]: { ...a, status: 'failed' } }));
        return false;
      } finally {
        inFlight.current.delete(k);
      }
    },
    [client, slug],
  );

  const answer = useCallback(
    (phase: AttemptPhase, questionId: string, chosen: OptionKey, confidence: Confidence) =>
      send(phase, questionId, { attemptId: newAttemptId(), chosen, confidence, status: 'sending' }),
    [send],
  );

  const retry = useCallback(
    (phase: AttemptPhase, questionId: string): Promise<boolean> => {
      const a = answers[answerKey(phase, questionId)];
      return a?.status === 'failed' ? send(phase, questionId, a) : Promise.resolve(false);
    },
    [answers, send],
  );

  /** Sends every answer kept on the device after a failed send (back online), each with its own id: recorded once. */
  const retryAll = useCallback(() => {
    for (const [k, a] of Object.entries(answers)) {
      if (a.status !== 'failed') continue;
      const at = k.indexOf(':');
      void send(k.slice(0, at) as AttemptPhase, k.slice(at + 1), a);
    }
  }, [answers, send]);
  const waiting = Object.values(answers).filter((a) => a.status === 'failed').length;

  return { answers, marks, misses, answer, retry, retryAll, waiting };
}
