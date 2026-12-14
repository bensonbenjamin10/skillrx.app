import type { StoredAttempt } from './model';

/** A live question that names a concept (content's concept_questions, by shape), with its right option as signed. */
export interface ConceptQuestion {
  topic: string;
  questionId: string;
  /** Null on rows written before it was stored: then any counted answer counts. */
  correct: string | null;
}

/**
 * Her record on a concept (R1-20b, server plan v2 H3): of the live questions naming it in any note, how many her
 * latest counted answer got wrong (`missed`) or right. Counting is per question and phase, so a question has at most
 * two counted answers; the note's counts when there is one, else the warm-up's. A question she never answered counts
 * in neither. An answer graded against another right option than the live one no longer applies (as `stillApplies`).
 */
export function conceptRecord(
  questions: readonly ConceptQuestion[],
  counted: ReadonlyArray<Pick<StoredAttempt, 'topicSlug' | 'questionId' | 'phase' | 'correct' | 'correctOption'>>,
): { missed: number; right: number } {
  const id = (topic: string, questionId: string) => `${topic}\u0000${questionId}`;
  const liveKey = new Map(questions.map((q) => [id(q.topic, q.questionId), q.correct] as const));
  const latest = new Map<string, { phase: string; correct: boolean }>();
  for (const a of counted) {
    const key = id(a.topicSlug, a.questionId);
    const live = liveKey.get(key);
    if (live === undefined || (live !== null && a.correctOption !== null && a.correctOption !== live)) continue;
    if (!latest.has(key) || a.phase === 'note') latest.set(key, a);
  }
  let missed = 0;
  let right = 0;
  for (const q of questions) {
    const a = latest.get(id(q.topic, q.questionId));
    if (!a) continue;
    if (a.correct) right++;
    else missed++;
  }
  return { missed, right };
}
