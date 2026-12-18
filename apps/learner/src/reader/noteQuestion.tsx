import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import { QuestionCard } from './QuestionCard';
import { answerKey, type Answer } from './useAnswers';

interface Args {
  questions: ReadonlyMap<string, Question>;
  answers: Record<string, Answer>;
  onAnswer: (qid: string, chosen: OptionKey, c: Confidence) => void;
  onRetry: (qid: string) => void;
  onExplain: (qid: string) => void;
  /** Questions whose answer was shown while listening: closed for answering in this visit. */
  revealed: ReadonlySet<string>;
}

/**
 * The note's quick check for a question id, as `BlockView` draws it inside the note: its answer in the note, and
 * whether the doctor met it in the warm-up (missed there, it comes back here, canon 07 part 4).
 */
export function noteQuestion({ questions, answers, onAnswer, onRetry, onExplain, revealed }: Args) {
  return (qid: string) => {
    const q = questions.get(qid);
    if (!q) return null;
    const warm = answers[answerKey('warmup', qid)];
    return (
      <QuestionCard
        question={q}
        answer={answers[answerKey('note', qid)]}
        backFromWarmup={warm?.status === 'done' && warm.correct === false}
        seenInWarmup={warm?.status === 'done'}
        onAnswer={(chosen, c) => onAnswer(qid, chosen, c)}
        onRetry={() => onRetry(qid)}
        onExplain={() => onExplain(qid)}
        locked={revealed.has(qid)}
      />
    );
  };
}
