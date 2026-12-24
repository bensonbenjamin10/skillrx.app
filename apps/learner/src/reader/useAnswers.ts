import type { AttemptPhase, BlockMark, Confidence, OptionKey, OthersAnswered, TopicLearningState } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { answerSync, type Outcome } from './answerSync';
import { newAttemptId } from './model';
import { withoutWaiting, withWaiting, type Waiting } from './waiting';
import { waitingStore } from './waitingStore';

/** One answer on this device: sent, waiting for the server, or kept here after a failed send. */
export interface Answer {
  attemptId: string;
  chosen: OptionKey;
  confidence: Confidence;
  status: 'sending' | 'failed' | 'done';
  /** When it was answered (sent with a later sync). */
  answeredAt?: string;
  /** The topic or question is gone (404): it stays failed and is not resent by itself. */
  gone?: boolean;
  /** The server's verdict; the app never decides it. */
  correct?: boolean;
  correctOption?: OptionKey;
  /** How others answered it (R1-271): it came with the verdict; absent when too few have. */
  others?: OthersAnswered;
}

export const answerKey = (phase: AttemptPhase, questionId: string): string => `${phase}:${questionId}`;

/**
 * The doctor's answers in this topic. A pick that got no answer from the server is kept on the device for this doctor
 * (`waitingStore`), so it outlives a closed note or a restarted app; it is resent with its own attempt id (recorded
 * once) when the note opens and when the device is back online, picks waiting from other topics included. A refusal at
 * the meter's limit is not a failure: the pick is dropped and `onLimit` shows the limit and the plans. `answer` takes
 * the attempt's id when the caller must know it ("Check me" follows its own pick).
 */
export function useAnswers(slug: string, initial: TopicLearningState, onLimit: () => void) {
  const { client, doctor } = useSession();
  const doctorId = doctor?.id ?? null;
  const limited = useRef(onLimit);
  limited.current = onLimit;
  const [answers, setAnswers] = useState<Record<string, Answer>>(() =>
    Object.fromEntries(
      initial.attempts.map((a) => [answerKey(a.phase, a.questionId), { attemptId: '', chosen: a.chosen, confidence: a.confidence, status: 'done' as const, correct: a.correct, others: a.phase === 'note' ? initial.others?.[a.questionId] : undefined }]),
    ),
  );
  const [marks, setMarks] = useState<BlockMark[]>(initial.marks);
  const [misses, setMisses] = useState<Record<string, number>>(initial.misses);
  const answersNow = useRef(answers);
  answersNow.current = answers;
  /** The last answer the server graded, by question, while a newer pick is on its way. */
  const graded = useRef(new Map<string, Answer>());

  const sync = useMemo(() => {
    const here = (w: Waiting) => w.slug === slug;
    const put = (w: Waiting, a: Answer | null) =>
      setAnswers((all) => {
        const k = answerKey(w.phase, w.questionId);
        return a ? { ...all, [k]: a } : Object.fromEntries(Object.entries(all).filter(([key]) => key !== k));
      });
    const pick = (w: Waiting): Answer => ({ attemptId: w.attemptId, chosen: w.chosen, confidence: w.confidence, answeredAt: w.answeredAt, status: 'sending' });
    return answerSync({
      post: (s, body) => client.learning.postAttempt({ slug: s }, body),
      sending: (w) => {
        if (!here(w)) return;
        // A question answered before can be answered again ("Check me"): if this pick is refused at the limit, the
        // answer the server already graded shows again, rather than none.
        const k = answerKey(w.phase, w.questionId);
        const before = answersNow.current[k];
        if (before?.status === 'done' && before.attemptId !== w.attemptId) graded.current.set(k, before);
        put(w, pick(w));
      },
      settled: (w, o: Outcome, r) => {
        if (!here(w)) return;
        // A practice retry is shown as answered; the server's counted answer decides the marks.
        if (o === 'done' && r) {
          put(w, { ...pick(w), status: 'done', correct: r.attempt.correct, correctOption: r.correctOption, others: r.others });
          setMarks(r.marks);
          setMisses((m) => ({ ...m, [w.questionId]: r.misses }));
        } else if (o === 'limit') put(w, graded.current.get(answerKey(w.phase, w.questionId)) ?? null);
        else put(w, { ...pick(w), status: 'failed', gone: o === 'gone' });
      },
      keep: (w) => doctorId && void waitingStore.update(doctorId, (q) => withWaiting(q, w)),
      release: (w) => doctorId && void waitingStore.update(doctorId, (q) => withoutWaiting(q, w)),
      limit: () => limited.current(),
    });
  }, [client, slug, doctorId]);

  const waitingOf = useCallback(
    (phase: AttemptPhase, questionId: string, a: Answer): Waiting => ({
      slug,
      phase,
      questionId,
      attemptId: a.attemptId,
      chosen: a.chosen,
      confidence: a.confidence,
      // A spoken answer in Listen (R1-162): not asked Sure / Guess, sent as spoken (contracts couple the two).
      ...(a.confidence === 'unasked' ? { source: 'voice' as const } : {}),
      answeredAt: a.answeredAt ?? new Date().toISOString(),
    }),
    [slug],
  );

  const answer = useCallback(
    async (phase: AttemptPhase, questionId: string, chosen: OptionKey, confidence: Confidence, attemptId: string = newAttemptId()) =>
      (await sync.sendOne(waitingOf(phase, questionId, { attemptId, chosen, confidence, status: 'sending', answeredAt: new Date().toISOString() }))) === 'done',
    [sync, waitingOf],
  );

  const retry = useCallback(
    async (phase: AttemptPhase, questionId: string): Promise<boolean> => {
      const a = answersNow.current[answerKey(phase, questionId)];
      return a?.status === 'failed' ? (await sync.sendOne(waitingOf(phase, questionId, a))) === 'done' : false;
    },
    [sync, waitingOf],
  );

  /** Sends every pick waiting on the device (this note's and other topics'), each once with its own id. */
  const retryAll = useCallback(async () => {
    const stored = doctorId ? await waitingStore.load(doctorId) : [];
    const mine = Object.entries(answersNow.current).flatMap(([k, a]) => {
      if (a.status !== 'failed' || a.gone) return [];
      const at = k.indexOf(':');
      return [waitingOf(k.slice(0, at) as AttemptPhase, k.slice(at + 1), a)];
    });
    await sync.resendAll([...mine, ...stored]);
  }, [doctorId, sync, waitingOf]);

  // Opening the note: picks of this topic kept on the device show as waiting, then everything waiting is sent.
  useEffect(() => {
    if (!doctorId) return;
    let live = true;
    void waitingStore.load(doctorId).then((stored) => {
      if (!live || !stored.length) return;
      setAnswers((all) => {
        const next = { ...all };
        for (const w of stored) {
          const k = answerKey(w.phase, w.questionId);
          if (w.slug === slug && next[k]?.status !== 'done') next[k] = { attemptId: w.attemptId, chosen: w.chosen, confidence: w.confidence, answeredAt: w.answeredAt, status: 'failed' };
        }
        return next;
      });
      void sync.resendAll(stored);
    });
    return () => {
      live = false;
    };
  }, [doctorId, slug, sync]);

  const waiting = Object.values(answers).filter((a) => a.status === 'failed' && !a.gone).length;

  return { answers, marks, misses, answer, retry, retryAll, waiting };
}
