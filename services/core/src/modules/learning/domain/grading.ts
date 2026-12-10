import type { AttemptPhase, BlockMark, OptionKey } from '@skillrx/contracts';
import type { AnswerKey, StoredAttempt } from './model';

export type Grade =
  | { ok: true; correct: boolean; correctOption: OptionKey }
  | { ok: false; code: 'NOT_FOUND' | 'VALIDATION_FAILED'; message: string };

/**
 * Grades an answer against the live version's key. The app's own idea of right or wrong is never asked for: the
 * topic payload carries the answers for offline reading, but only this decides what is recorded.
 */
export function grade(key: AnswerKey, questionId: string, phase: AttemptPhase, chosen: OptionKey): Grade {
  const q = key.questions.find((x) => x.id === questionId);
  if (!q) return { ok: false, code: 'NOT_FOUND', message: 'This question is no longer in the note.' };
  if (phase === 'warmup' && !key.warmup.includes(questionId))
    return { ok: false, code: 'VALIDATION_FAILED', message: 'That question is not in this topic’s warm-up.' };
  if (!q.options.includes(chosen)) return { ok: false, code: 'VALIDATION_FAILED', message: `Option ${chosen} is not one of this question’s options.` };
  return { ok: true, correct: chosen === q.correct, correctOption: q.correct };
}

/**
 * The quiet margin marks (canon 07 part 4): a teal tick beside a block whose question the doctor got right, an amber
 * dot where they missed it. Counted answers only (a practice retry does not move a mark), of the live version; on a
 * block taught by several answered questions, the latest answer decides. In reading order.
 */
export function marksFor(key: AnswerKey, counted: readonly StoredAttempt[]): BlockMark[] {
  const teaches = new Map(key.questions.map((q) => [q.id, q.teaches] as const));
  const byBlock = new Map<string, BlockMark['mark']>();
  const ordered = [...counted].sort((a, b) => a.answeredAt.getTime() - b.answeredAt.getTime());
  for (const a of ordered) for (const b of teaches.get(a.questionId) ?? []) byBlock.set(b, a.correct ? 'knew' : 'missed');
  return key.blockIds.filter((id) => byBlock.has(id)).map((blockId) => ({ blockId, mark: byBlock.get(blockId)! }));
}

/** A device clock ahead of the server's is brought back to the server's: a time from the future never wins. */
export const notAfter = (at: Date, now: Date): Date => (at.getTime() > now.getTime() ? now : at);

/**
 * A device time put on the server's clock. `sentAt` is the device's clock when it sent the request, so the device's
 * skew is `now - sentAt` (plus the trip, which only makes the save a little newer); `at` moved by it is when the
 * device saw the block in server time, never after `now`. A tablet 20 minutes slow that saved later in real time
 * therefore still wins over a phone with a correct clock.
 */
export const onServerClock = (at: Date, sentAt: Date, now: Date): Date => notAfter(new Date(at.getTime() + (now.getTime() - sentAt.getTime())), now);

/**
 * The counted answers that still apply to the live version: their question is still in the note, with the answer
 * they were graded against (content refuses a changed answer under a kept id; this also holds across a removal and a
 * re-add). Counting is per question and phase, not per version, so a republish keeps marks and the warm-up done.
 */
export function stillApplies(key: AnswerKey, counted: readonly StoredAttempt[]): StoredAttempt[] {
  const correct = new Map(key.questions.map((q) => [q.id, q.correct] as const));
  return counted.filter((a) => correct.has(a.questionId) && (a.correctOption === null || a.correctOption === correct.get(a.questionId)));
}
