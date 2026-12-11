import type { TopicDocument } from '@skillrx/contracts';

/**
 * Rule L9 (canon 07 part 4): a missed warm-up question always comes back after the block that teaches it. So each
 * warm-up question must also be asked in the note, by a question block or a case step, after the first block it
 * teaches (the importer already keeps a question block after its teaching block; a case step is checked here).
 */
export function warmupReturnIssues(d: Pick<TopicDocument, 'warmup' | 'blocks' | 'questions'>): string[] {
  const out: string[] = [];
  const index = new Map(d.blocks.map((b, i) => [b.id, i] as const));
  for (const id of d.warmup) {
    const q = d.questions.find((x) => x.id === id);
    if (!q) continue; // the import contract reports a missing question
    const taught = Math.min(...q.teaches.map((t) => index.get(t) ?? Infinity));
    const asked = d.blocks.flatMap((b, i) => ((b.type === 'question' && b.questionId === id) || (b.type === 'case' && b.steps.some((s) => s.questionId === id)) ? [i] : []));
    if (!asked.length) out.push(`warmup: "${id}" is not asked in the note; a missed warm-up question must come back after the block that teaches it (add a question block or a case step for it)`);
    else if (!asked.some((i) => i > taught)) out.push(`warmup: "${id}" is asked in the note only before the block that teaches it; ask it after that block`);
  }
  return out;
}
