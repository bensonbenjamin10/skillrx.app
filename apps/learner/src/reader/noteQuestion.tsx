import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import type { ReactNode } from 'react';
import { QuestionCard } from './QuestionCard';
import { QuestionMore } from './QuestionMore';
import type { QuestionReport } from './report/useReport';
import { answerKey, type Answer } from './useAnswers';

interface Args {
  questions: ReadonlyMap<string, Question>;
  answers: Record<string, Answer>;
  /** Wrong answers by question id (the server's count). */
  misses: Record<string, number>;
  onAnswer: (qid: string, chosen: OptionKey, c: Confidence) => void;
  onRetry: (qid: string) => void;
  onExplain: (qid: string) => void;
  /** To the block that teaches a question; null where the note shows none. */
  onTaught: (q: Question) => (() => void) | null;
  onAsk: (q: Question) => void;
  /** "Report an error" on a question (R1-271). */
  reportOf: (q: Question) => QuestionReport;
  /** Whether her pen's notes have the margin beside a question: what else there is to say stays behind its link. */
  inked: (qid: string) => boolean;
  /** Questions whose answer was shown while listening: closed for answering in this visit. */
  revealed: ReadonlySet<string>;
  /** The attempts sent from Ask Rx's "Check me". */
  fromRx: ReadonlySet<string>;
}

/**
 * The note's quick check for a question id, as `BlockView` draws it inside the note: its answer in the note, and
 * whether the doctor met it in the warm-up (missed there, it comes back here, canon 07 part 4).
 */
export function noteQuestion({ questions, answers, misses, onAnswer, onRetry, onExplain, onTaught, onAsk, reportOf, inked, revealed, fromRx }: Args) {
  return (qid: string, ring?: ReactNode) => {
    const q = questions.get(qid);
    if (!q) return null;
    const warm = answers[answerKey('warmup', qid)];
    return (
      <QuestionCard
        question={q}
        ring={ring}
        answer={answers[answerKey('note', qid)]}
        misses={misses[qid] ?? 0}
        backFromWarmup={warm?.status === 'done' && warm.correct === false}
        seenInWarmup={warm?.status === 'done'}
        onAnswer={(chosen, c) => onAnswer(qid, chosen, c)}
        onRetry={() => onRetry(qid)}
        onExplain={() => onExplain(qid)}
        held={fromRx.has(answers[answerKey('note', qid)]?.attemptId ?? '')}
        locked={revealed.has(qid)}
        more={inked(qid) ? undefined : (answer) => <QuestionMore question={q} answer={answer} onTaught={onTaught(q)} onAsk={() => onAsk(q)} report={reportOf(q)} />}
      />
    );
  };
}
