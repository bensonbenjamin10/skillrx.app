import type { TopicSummary } from '@skillrx/contracts';
import type { AnswerKey, StoredAttempt } from './model';

/**
 * What the doctor did in a note they finished (the first win, spine step 9): its sections (the same list the reader
 * shows as "In this note", never a count of blocks: round 3, A3-03), and their first answers to its quick checks. `counted` are the doctor's counted answers that still apply to the live version.
 */
export function summarize(key: AnswerKey, counted: StoredAttempt[]): TopicSummary {
  const checks = new Set(key.checkIds);
  const answered = counted.filter((a) => a.phase === 'note' && checks.has(a.questionId));
  return {
    sections: key.sectionIds.length,
    checks: checks.size,
    checksAnswered: answered.length,
    checksRight: answered.filter((a) => a.correct).length,
  };
}
