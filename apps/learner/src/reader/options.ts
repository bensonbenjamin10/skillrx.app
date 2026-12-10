import type { OptionKey } from '@skillrx/contracts';
import type { OptionState } from './OptionRow';
import type { Answer } from './useAnswers';

/**
 * How an option shows. Before the server answers, only the doctor's pick. After, the pick by the server's verdict; the
 * right option is the server's, or for an answer read back from another device, the note's own key (display only).
 */
export function optionState(k: OptionKey, answer: Answer | undefined, picked: OptionKey | null, noteKey: OptionKey): OptionState {
  if (!answer || answer.status !== 'done') return (answer?.chosen ?? picked) === k ? 'picked' : 'idle';
  const right = answer.correctOption ?? (answer.correct ? answer.chosen : noteKey);
  if (k === answer.chosen) return answer.correct ? 'rightPick' : 'wrongPick';
  return k === right ? 'answer' : 'other';
}
