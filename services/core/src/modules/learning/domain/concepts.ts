import type { StoredAttempt } from './model';

/** A live question that names a concept (content's concept_questions, by shape). */
export interface ConceptQuestion {
  topic: string;
  questionId: string;
}

/**
 * Her record on a concept (R1-20b, server plan v2 H3): of the live questions naming it in any note, how many her
 * latest counted answer got wrong (`missed`) or right. Counting is per question and phase, so a question has at most
 * two counted answers; the note's counts when there is one, else the warm-up's. A question she never answered counts
 * in neither. `counted` holds only answers that still apply to their note's live key (`stillApplies`).
 */
export function conceptRecord(
  questions: readonly ConceptQuestion[],
  counted: ReadonlyArray<Pick<StoredAttempt, 'topicSlug' | 'questionId' | 'phase' | 'correct'>>,
): { missed: number; right: number } {
  const latest = new Map<string, { phase: string; correct: boolean }>();
  for (const a of counted) {
    const key = `${a.topicSlug}\u0000${a.questionId}`;
    if (!latest.has(key) || a.phase === 'note') latest.set(key, a);
  }
  let missed = 0;
  let right = 0;
  for (const q of questions) {
    const a = latest.get(`${q.topic}\u0000${q.questionId}`);
    if (!a) continue;
    if (a.correct) right++;
    else missed++;
  }
  return { missed, right };
}
