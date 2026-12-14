import { type PublicPathPreview, RX_ASKS_PER_DAY, SUPPORT_EMAIL } from '@skillrx/contracts';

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

const RENEW: FaqItem = {
  id: 'renew',
  question: 'Does a plan renew by itself?',
  answer: () =>
    'No. A web plan is paid once and ends on its date. To keep reading, pay again before it ends and the new time is added on.',
};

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
      `Rx reads with you. Select a line and ask about it: Rx answers from SkillRx’s notes, starting with the one you are reading, and says so when the answer is not in them. ${RX_ASKS_PER_DAY} answers a day, free.`,
  },
  {
    id: 'exams',
    question: 'Which exams does it plan for?',
    answer: ({ exams, subjects }) =>
      exams.length
        ? `Pick your exam and its date, and SkillRx lays your reading out to that day. You can pick ${listOf(exams.map(inSentence))}.${subjects.length ? ` Notes are in ${listOf(subjects)} for now.` : ''}`
        : null,
  },
  RENEW,
];

/** The Plans page's questions (board Plans, approved 13 Dec 2026, 22:41 IST). */
export const PLANS_FAQ: readonly FaqItem[] = [
  RENEW,
  {
    id: 'refund',
    question: 'Can I get a refund?',
    // The Terms (terms-2026-12-10, "Refunds"), word for word in substance.
    answer: () =>
      `Yes, within 7 days. A plan bought on the website is refunded in full within 7 calendar days of its start, no questions asked: write to ${SUPPORT_EMAIL} from the mobile number you signed in with. After that, only a duplicate charge, a billing error or a fault on our side that we confirm is refunded.`,
  },
  { id: 'tax', question: 'Do prices include tax?', answer: () => null },
  {
    id: 'rx',
    question: 'Is Ask Rx part of the plan?',
    answer: () => `Ask Rx is free for everyone: ${RX_ASKS_PER_DAY} answers a day, with or without a plan. A plan removes the daily reading limit.`,
  },
];

/**
 * What the home page's questions may say, from the plan preview: the exams the planner offers, and the subject that
 * has published notes. The server names notes only for the preview's chosen subject, so with no subject chosen (or
 * no notes) the line is left out rather than guessed. Null preview (server down): no exams question.
 */
export function faqFacts(freeMinutes: number | null, preview: PublicPathPreview | null): FaqFacts {
  if (!preview) return { freeMinutes, exams: [], subjects: [] };
  const subject = preview.options.specialties.find((s) => s.id === preview.chosen.specialtyId);
  return {
    freeMinutes,
    exams: preview.options.exams.map((e) => e.name),
    subjects: subject && preview.live.count > 0 ? [subject.short] : [],
  };
}

/** "Exit exam" reads "exit exam" inside a sentence; "NEET PG", "USMLE Step 1" and "MBBS university exam" stay. */
function inSentence(name: string): string {
  const first = name.split(' ')[0] ?? '';
  return first === first.toUpperCase() ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

function listOf(names: readonly string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
