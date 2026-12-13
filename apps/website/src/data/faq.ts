import { RX_ASKS_PER_DAY } from '@skillrx/contracts';

/**
 * The questions on the home page. Only a question whose answer Benson has approved is listed: the boards drew six
 * questions with one answer ("Is SkillRx free?"); answers 2 to 6 are still being written (thread "Plan the SkillRx
 * public website"), and a question with no answer is not shown. Answers state only what is live (claims register).
 */
export interface FaqItem {
  id: string;
  question: string;
  /** Built from the server's numbers where it has one, so a changed allowance cannot leave the answer stale. */
  answer: (n: { freeMinutes: number }) => string;
}

export const FAQ: readonly FaqItem[] = [
  {
    id: 'free',
    question: 'Is SkillRx free?',
    answer: ({ freeMinutes }) =>
      `Yes. Every day you get ${freeMinutes} minutes of reading, your path and recall, and ${RX_ASKS_PER_DAY} answers from Rx. A plan removes the daily reading limit.`,
  },
];
