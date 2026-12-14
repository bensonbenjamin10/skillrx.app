import { RX_ASKS_PER_DAY, SUPPORT_EMAIL } from '@skillrx/contracts';

/**
 * The questions on the home page and the Plans page, as the boards drew them. Answers state only what is live
 * (claims register), and are built from the server's own facts where it has them, so a changed allowance or a new
 * exam cannot leave an answer stale. A question whose answer cannot be stated truthfully yet returns null and is not
 * shown: "Which book are the notes from?" (naming the book waits on Benson) and "Do prices include tax?" (GST waits
 * on Benson). The answers added on 14 Dec 2026 are listed for Benson's yes (website-build thread).
 */
export interface FaqFacts {
  freeMinutes: number | null;
  /** The exam names the planner offers, in its order. Empty when the server could not be reached. */
  exams: readonly string[];
  /** The subjects with published notes ("Medicine"). Empty when the server could not be reached. */
  subjects: readonly string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: (facts: FaqFacts) => string | null;
}

export interface FaqAnswer {
  id: string;
  question: string;
  answer: string;
}

/** The questions a page can answer today, in order. The page and its structured data both use this list. */
export function answerable(items: readonly FaqItem[], facts: FaqFacts): FaqAnswer[] {
  return items.flatMap((q) => {
    const answer = q.answer(facts);
    return answer ? [{ id: q.id, question: q.question, answer }] : [];
  });
}

export const FAQ: readonly FaqItem[] = [
  {
    id: 'free',
    question: 'Is SkillRx free?',
    answer: ({ freeMinutes }) =>
      `Yes. Every day you get ${freeMinutes ? `${freeMinutes} minutes of reading` : 'free reading'}, your path and recall, and ${RX_ASKS_PER_DAY} answers from Rx. A plan removes the daily reading limit.`,
  },
  { id: 'book', question: 'Which book are the notes from?', answer: () => null },
  {
    id: 'checks',
    question: 'Who checks the notes?',
    answer: () => 'A doctor. Every note is reviewed and signed off by a doctor before anyone can read it.',
  },
  {
    id: 'rx',
    question: 'What is Rx?',
    answer: () =>
      `Rx reads the note with you. Select a line and ask about it: Rx answers from the note you are reading, and says so when the answer is not in it. ${RX_ASKS_PER_DAY} answers a day, free.`,
  },
  {
    id: 'exams',
    question: 'Which exams does it plan for?',
    answer: ({ exams, subjects }) =>
      exams.length
        ? `${listOf(exams)}. Pick your exam and its date, and SkillRx lays your reading out to that day.${subjects.length ? ` Notes are in ${listOf(subjects)} for now.` : ''}`
        : null,
  },
];

/** The Plans page's questions (board Plans, approved 13 Dec 2026, 22:41 IST). */
export const PLANS_FAQ: readonly FaqItem[] = [
  {
    id: 'renew',
    question: 'Does a plan renew by itself?',
    answer: () =>
      'No. A web plan is paid once and ends on its date. To keep reading, pay again before it ends and the new time is added on.',
  },
  {
    id: 'refund',
    question: 'Can I get a refund?',
    // The Terms (terms-2026-12-10, "Refunds"), word for word in substance.
    answer: () =>
      `Yes, within 7 days. A plan bought on the website is refunded in full within 7 days of its start, no questions asked: write to ${SUPPORT_EMAIL}. After that, only a duplicate charge, a billing error or a fault on our side is refunded.`,
  },
  { id: 'tax', question: 'Do prices include tax?', answer: () => null },
  {
    id: 'rx',
    question: 'Is Ask Rx part of the plan?',
    answer: () => `Ask Rx is free for everyone: ${RX_ASKS_PER_DAY} answers a day, with or without a plan. A plan removes the daily reading limit.`,
  },
];

function listOf(names: readonly string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
