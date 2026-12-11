import type { TopicSummary } from '@skillrx/contracts';
import type { AnswerKey, StoredAttempt } from './model';

/** Block types that are not something a doctor reads: a section heading, and the slot an in-note question sits in. */
const NOT_READ = new Set(['heading', 'question']);

/**
 * What the doctor did in a note they finished (the first win, spine step 9): the teaching blocks in it, and their
 * first answers to its quick checks. `counted` are the doctor's counted answers that still apply to the live version.
 */
export function summarize(key: AnswerKey, counted: StoredAttempt[]): TopicSummary {
  const checks = new Set(key.checkIds);
  const answered = counted.filter((a) => a.phase === 'note' && checks.has(a.questionId));
  return {
    blocksRead: key.blockTypes.filter((t) => !NOT_READ.has(t)).length,
    checks: checks.size,
    checksAnswered: answered.length,
    checksRight: answered.filter((a) => a.correct).length,
  };
}
