/**
 * Rule L9 (canon 07 part 4), one definition for the content validator, the server's import check and the learning
 * context: a missed warm-up question always comes back after the block that teaches it. Pure.
 *
 * For each warm-up question: it returns after the LAST of the blocks it `teaches` (in reading order), and is asked
 * again by the first question block or case step that asks it after that block (`inNoteBlockId`: the question block,
 * or the case block holding the step). A document must have such a re-ask for every warm-up question.
 */

interface WarmupDoc {
  warmup: readonly string[];
  blocks: ReadonlyArray<{ id: string; type: string; questionId?: string; steps?: ReadonlyArray<object> }>;
  questions: ReadonlyArray<{ id: string; teaches: readonly string[] }>;
}

export interface WarmupPlace {
  questionId: string;
  /** The last block the question teaches, in reading order. */
  returnAfterBlockId: string;
  /** The question block or case block that asks it after that block; null when the note has none (an older version). */
  inNoteBlockId: string | null;
}

const asks = (b: WarmupDoc['blocks'][number], id: string): boolean =>
  (b.type === 'question' && b.questionId === id) || (b.type === 'case' && (b.steps ?? []).some((s) => (s as { questionId?: string }).questionId === id));

/** Where each warm-up question comes back, in warm-up order. A question that teaches no block of the note has none. */
export function warmupPlaces(d: WarmupDoc): WarmupPlace[] {
  const index = new Map(d.blocks.map((b, i) => [b.id, i] as const));
  const seen = new Set<string>();
  return d.warmup.flatMap((id) => {
    if (seen.has(id)) return [];
    seen.add(id);
    const q = d.questions.find((x) => x.id === id);
    const taught = (q?.teaches ?? []).map((t) => index.get(t)).filter((i): i is number => i !== undefined);
    if (!taught.length) return [];
    const last = Math.max(...taught);
    const again = d.blocks.findIndex((b, i) => i > last && asks(b, id));
    return [{ questionId: id, returnAfterBlockId: d.blocks[last]!.id, inNoteBlockId: again >= 0 ? d.blocks[again]!.id : null }];
  });
}

/** The L9 problems of a document, at `warmup.<i>`: a warm-up question with no re-ask after its last teaching block. */
export function warmupReturnIssues(d: WarmupDoc): Array<{ path: (string | number)[]; message: string }> {
  return warmupPlaces(d).flatMap((p) => {
    if (p.inNoteBlockId) return [];
    const path = ['warmup', d.warmup.indexOf(p.questionId)];
    const askedBefore = d.blocks.some((b) => asks(b, p.questionId));
    return [
      {
        path,
        message: askedBefore
          ? `warm-up question "${p.questionId}" is asked in the note only before "${p.returnAfterBlockId}", the last block it teaches; ask it after that block`
          : `warm-up question "${p.questionId}" is not asked in the note; a missed warm-up question must come back after "${p.returnAfterBlockId}" (add a question block or a case step for it)`,
      },
    ];
  });
}
