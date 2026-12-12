import type { AnswerKey } from './model';

/**
 * Why a lesson run cannot be saved against the live note, or null if it can: the lesson must be in the note, and the
 * step reached and every step with an outcome must be that lesson's own. A finished run has an outcome for every step.
 * Pure.
 */
export function lessonRunProblem(
  key: Pick<AnswerKey, 'lessons'>,
  blockId: string,
  run: { stepId: string; outcomes: Record<string, string>; finished: boolean },
): { path: string; message: string } | null {
  const lesson = key.lessons.find((l) => l.blockId === blockId);
  if (!lesson) return { path: 'blockId', message: 'not an active lesson of the live version' };
  if (!lesson.stepIds.includes(run.stepId)) return { path: 'stepId', message: 'not a step of this lesson' };
  const stray = Object.keys(run.outcomes).find((id) => !lesson.stepIds.includes(id));
  if (stray) return { path: `outcomes.${stray}`, message: 'not a step of this lesson' };
  if (run.finished && lesson.stepIds.some((id) => !(id in run.outcomes))) return { path: 'outcomes', message: 'a finished run has an outcome for every step' };
  return null;
}

/**
 * Whether a stored run still fits the live note: its lesson is there with exactly the steps, in the order, it was saved
 * against. A run from before a version that added, removed or reordered steps is dropped, so the lesson starts again
 * rather than resuming at a step that now means something else. Pure.
 */
export function runStillFits(key: Pick<AnswerKey, 'lessons'>, run: { blockId: string; stepIds: readonly string[] }): boolean {
  const lesson = key.lessons.find((l) => l.blockId === run.blockId);
  return !!lesson && lesson.stepIds.length === run.stepIds.length && lesson.stepIds.every((id, i) => run.stepIds[i] === id);
}
