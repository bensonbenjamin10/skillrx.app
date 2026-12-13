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
  answer: (n: { freeMinutes: number | null }) => string;
}

export const FAQ: readonly FaqItem[] = [
  {
    id: 'free',
    question: 'Is SkillRx free?',
    answer: ({ freeMinutes }) =>
      `Yes. Every day you get ${freeMinutes ? `${freeMinutes} minutes of reading` : 'free reading'}, your path and recall, and ${RX_ASKS_PER_DAY} answers from Rx. A plan removes the daily reading limit.`,
  },
];

/**
 * The Plans page's questions (board Plans, approved 13 Dec 2026, 22:41 IST). The board drew four; only the first has
 * an approved answer, true by ADR-0005 (a web plan is paid once and paying early adds the time on).
 */
export const PLANS_FAQ: readonly FaqItem[] = [
  {
    id: 'renew',
    question: 'Does a plan renew by itself?',
    answer: () =>
      'No. A web plan is paid once and ends on its date. To keep reading, pay again before it ends and the new time is added on.',
  },
];
