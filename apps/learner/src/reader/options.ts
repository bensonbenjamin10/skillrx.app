import type { OptionKey, OthersAnswered, Span } from '@skillrx/contracts';
import { plain } from './model';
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

const FARED: Partial<Record<OptionState, string>> = { rightPick: 'your answer, right', wrongPick: 'your answer, not right', answer: 'the right answer' };

/** What a screen reader hears for an option: its letter and words, then how it fared, which the row only draws. */
export function optionSaid(k: OptionKey, text: readonly Span[], state: OptionState): string {
  const fared = FARED[state];
  return `${k}. ${plain(text)}${fared ? `, ${fared}` : ''}`;
}

/** The verdict's one line, in the note and in the fuller explanation. */
export const verdictLine = (correct: boolean, right: OptionKey): string => (correct ? `Right. It’s ${right}.` : `Not quite. It’s ${right}.`);

/** The link to the fuller explanation names what is behind it: why her pick felt right, or what a right answer leaves to read; and how others answered, when that is there (R1-271). */
export const moreLink = (correct: boolean, chosen: OptionKey, others: boolean): string =>
  others ? (correct ? 'The clue, and how others answered' : `Why ${chosen} felt right, and how others answered`) : correct ? 'The clue and the other options' : `Why ${chosen} felt right, and more`;

/** Whose answers the shares are (R1-271): "First answers from about 210 residents in year 2". */
export const othersLine = (o: OthersAnswered): string => `First answers from about ${o.about.toLocaleString('en-IN')} ${o.group === 'year' ? `residents in year ${o.year}` : 'doctors on SkillRx'}`;
