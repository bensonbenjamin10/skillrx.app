import { type PublicPathPreview, type PublicPlansResponse, RX_ASKS_PER_DAY, SUPPORT_EMAIL } from '@skillrx/contracts';
import { readySpecialties } from './plan-view';
import { freeMinutesOf } from './source';

/**
 * The questions on the home page (drawing approved 26 Dec 2026) and the Plans page. Answers state only what is live
 * (claims register), and are built from the server's own facts where it has them, so a changed allowance, a new exam or a
 * new subject cannot leave an answer stale. A question whose answer cannot be stated truthfully yet returns null and is
 * not shown: "Do prices include tax?" (GST waits on Benson).
 */
export interface FaqFacts {
  freeMinutes: number | null;
  /** The exam names the planner offers, in its order. Empty when the server could not be reached. */
  exams: readonly string[];
  /** The specialties with live notes ("General Medicine"). Empty when the server could not be reached. */
  subjects: readonly string[];
  /** A plan can be bought now, at a price shown on the Plans page. */
  checkout: boolean;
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
    id: 'pay',
    question: 'Do I have to pay to read more?',
    answer: ({ freeMinutes, checkout }) => `A plan removes the ${freeMinutes ? `${freeMinutes}-minute` : 'daily'} limit. ${checkout ? 'The prices are on the Plans page.' : 'Prices will be shown here before launch.'}`,
  },
  {
    id: 'checks',
    question: 'Who checks the notes?',
    answer: () => 'A doctor. Every note is reviewed and signed off by a doctor before anyone can read it.',
  },
  { id: 'subjects', question: 'Which subjects are ready?', answer: ({ subjects }) => (subjects.length ? `${listOf(subjects)}.` : null) },
  { id: 'exams', question: 'Which exams can it plan for?', answer: ({ exams }) => (exams.length ? `${sentence(listOf(exams.map(inSentence)))}.` : null) },
  {
    id: 'missed',
    question: 'What if I miss a week?',
    answer: () => 'Your plan moves the notes you missed to later days and shows the new finish date.',
  },
  {
    id: 'rx',
    question: 'Is Rx a person?',
    answer: () => 'No. Rx is an AI tutor that answers from your notes. It is for learning, not for decisions about a patient.',
  },
];

/** The Plans page's questions (board Plans, approved 13 Dec 2026, 22:41 IST). */
export const PLANS_FAQ: readonly FaqItem[] = [
  RENEW,
  {
    id: 'refund',
    question: 'Can I get a refund?',
    // The Terms (terms-2026-12-26, "Refunds"), word for word in substance.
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

/** What the home page's questions may say, from the server's plans and default plan. Null: it could not be reached. */
export const faqFacts = (plans: PublicPlansResponse | null, preview: PublicPathPreview | null): FaqFacts => ({
  freeMinutes: freeMinutesOf(plans),
  exams: preview?.options.exams.map((e) => e.name) ?? [],
  subjects: preview ? readySpecialties(preview).map((s) => s.name) : [],
  checkout: plans?.checkoutAvailable ?? false,
});

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Exit exam" reads "exit exam" inside a sentence; "NEET PG", "USMLE Step 1" and "MBBS university exam" stay. */
function inSentence(name: string): string {
  const first = name.split(' ')[0] ?? '';
  return first === first.toUpperCase() ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

function listOf(names: readonly string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
