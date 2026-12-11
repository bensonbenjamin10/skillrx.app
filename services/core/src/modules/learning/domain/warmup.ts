import type { AnswerKey, StoredAttempt } from './model';

export interface WarmupReturn {
  questionId: string;
  returnAfterBlockId: string;
  inNoteBlockId: string | null;
}

/**
 * Rule L9 (canon 07 part 4): a missed warm-up question always comes back after the block that teaches it. For each
 * warm-up question whose counted warm-up answer was wrong and that has no counted answer in the note yet: the block it
 * returns after (the last of the blocks it teaches, in reading order) and the in-note question block that shows it,
 * when the note has one (the content validator requires one; see tools/src/validate-content.ts). In warm-up order.
 */
export function warmupReturns(key: AnswerKey, counted: readonly StoredAttempt[]): WarmupReturn[] {
  const missed = new Set(counted.filter((a) => a.phase === 'warmup' && !a.correct).map((a) => a.questionId));
  const answeredInNote = new Set(counted.filter((a) => a.phase === 'note').map((a) => a.questionId));
  return key.warmup.flatMap((id) => {
    if (!missed.has(id) || answeredInNote.has(id)) return [];
    const q = key.questions.find((x) => x.id === id);
    const taught = (q?.teaches ?? []).map((b) => key.blockIds.indexOf(b)).filter((i) => i >= 0);
    if (!taught.length) return [];
    const check = key.checkIds.indexOf(id);
    return [{ questionId: id, returnAfterBlockId: key.blockIds[Math.max(...taught)]!, inNoteBlockId: check >= 0 ? key.checkBlockIds[check]! : null }];
  });
}
