import type { AttemptPhase } from '@skillrx/contracts';
import type { AnswerKey } from './model';

/**
 * Practice answers (R1-04 review L10): every answer after the first to a question in a phase is practice. Practice is
 * kept for "Still confused?" (misses) but never counts: margin marks, the first win and Today read counted answers
 * only, and block mastery (canon 07 part 9, later) must weigh counted answers only. Practice is free to give but
 * bounded, so a script cannot fill the table: at most {@link PRACTICE_LIMIT.answers} practice answers per doctor in
 * any {@link PRACTICE_LIMIT.minutes} minutes, then 429 RATE_LIMITED until older ones age out.
 */
export const PRACTICE_LIMIT = { answers: 30, minutes: 10 } as const;

export const practiceWindowStart = (now: Date): Date => new Date(now.getTime() - PRACTICE_LIMIT.minutes * 60_000);

export const practiceAllowed = (recentPractice: number): boolean => recentPractice < PRACTICE_LIMIT.answers;

/**
 * The block an answer sits at, for the meter: a warm-up answer at the note's first block, a quick check at the block
 * that shows it, any other question (a case step) at the first block it teaches.
 */
export function answerBlock(key: Pick<AnswerKey, 'blockIds' | 'checkIds' | 'checkBlockIds' | 'questions'>, phase: AttemptPhase, questionId: string): string {
  const first = key.blockIds[0] ?? '';
  if (phase === 'warmup') return first;
  const shown = key.checkBlockIds[key.checkIds.indexOf(questionId)];
  if (shown) return shown;
  return key.questions.find((q) => q.id === questionId)?.teaches.find((id) => key.blockIds.includes(id)) ?? first;
}
