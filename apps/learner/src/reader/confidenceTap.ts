/**
 * What a tap on Sure or Guessing does (premium pass SH2). Before an option is picked the buttons still look ready, so a
 * tap sends nothing and says why; after a pick it sends the answer.
 */
export const PICK_FIRST = 'Pick an answer first';

export type ConfidenceTap = { send: true } | { send: false; say: typeof PICK_FIRST };

export function confidenceTap(needsPick: boolean): ConfidenceTap {
  return needsPick ? { send: false, say: PICK_FIRST } : { send: true };
}
