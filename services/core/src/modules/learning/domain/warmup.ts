import type { AnswerKey, StoredAttempt } from './model';

export interface WarmupReturn {
  questionId: string;
  returnAfterBlockId: string;
  inNoteBlockId: string | null;
}

/**
 * Rule L9 (canon 07 part 4): a missed warm-up question always comes back after the block that teaches it. For each
 * warm-up question whose counted warm-up answer was wrong and that has no counted answer in the note yet: its place
 * from the answer key (the last block it teaches, and the question block or case block that asks it after that block).
 * The place is computed by the one rule in `@skillrx/contracts` (warmup.ts), which the import check and the content
 * validator also run, so every live version has an in-note block for it. In warm-up order.
 */
export function warmupReturns(key: Pick<AnswerKey, 'warmupPlaces'>, counted: readonly StoredAttempt[]): WarmupReturn[] {
  const missed = new Set(counted.filter((a) => a.phase === 'warmup' && !a.correct).map((a) => a.questionId));
  const answeredInNote = new Set(counted.filter((a) => a.phase === 'note').map((a) => a.questionId));
  return key.warmupPlaces.filter((p) => missed.has(p.questionId) && !answeredInNote.has(p.questionId)).map((p) => ({ ...p }));
}
