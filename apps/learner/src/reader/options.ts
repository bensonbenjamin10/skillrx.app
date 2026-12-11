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

/** Two options to a row only when every option is at most this many characters (round 2 A19, round 3 A3-01). */
export const SHORT_OPTION = 12;

/**
 * How many options share a row: two only while every option is short ("Lymphoma", "TB"), so a long option never sits
 * beside another as a ragged, hug-width pill; otherwise one full-width row each, whose text wraps.
 */
export function choiceColumns(options: readonly { text: string }[]): 1 | 2 {
  return options.length > 1 && options.every((o) => o.text.length <= SHORT_OPTION) ? 2 : 1;
}
