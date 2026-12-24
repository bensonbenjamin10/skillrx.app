import type { Today, TodayTopic, TopicSummary } from '@skillrx/contracts';
import type { Answer } from './useAnswers';

/** What a phone's foot block keeps under its last row: the home indicator and a floating pill's rest. */
export const FOOT_CLEAR = 40;
/** The end has to stay in view this long before the note is finished by itself: a fling past it finishes nothing. */
export const END_DWELL_MS = 1000;
/** The share of the note's minutes that must have gone by for its end to finish it by itself. */
const READ_SHARE = 0.2;

/**
 * Whether reaching the end finishes the note without being asked (ADR-0035 §4). A note thrown to its end was not read,
 * however often it is opened there: it offers "Mark as read" instead. `seconds`: how long the note has been in front of
 * her on this device, over every visit; `minutes`: the whole note's.
 */
export const readToEnd = (seconds: number, minutes: number): boolean => seconds >= Math.max(1, minutes) * 60 * READ_SHARE;

/**
 * What the end does when she scrolls, or has not touched the note she opened (`still`): nothing; `stop` a wait she
 * scrolled away from; `ask` ("Mark as read"); or `wait` the moment that finishes it. A note finished before is only
 * brought up to date, so it never asks. Once the finish is sent, or failed, scrolling does nothing more.
 */
export function endStep(o: { finish: 'idle' | 'sending' | 'failed' | 'done'; atEnd: boolean; before: boolean; read: boolean; still?: boolean }): 'none' | 'stop' | 'ask' | 'wait' {
  if (o.finish !== 'idle') return 'none';
  if (!o.atEnd) return 'stop';
  if (o.before) return 'wait';
  return o.read && !o.still ? 'wait' : 'ask';
}

/** The answers the end speaks of, each as it first counted: one from an earlier visit has no `answeredAt` (its card may be due already). */
export function countedAnswers(answers: Readonly<Record<string, Answer>>, earlier: readonly { questionId: string; phase: string; correct: boolean; confidence: Answer['confidence'] }[]): (Pick<Answer, 'status' | 'correct' | 'confidence' | 'answeredAt'> & { questionId: string })[] {
  const old = new Map<string, (typeof earlier)[number]>(earlier.flatMap((a) => (a.phase === 'note' ? [[`note:${a.questionId}`, a] as const] : [])));
  return Object.entries(answers).flatMap(([k, a]) => {
    if (!k.startsWith('note:')) return [];
    const was = old.get(k);
    const questionId = k.slice('note:'.length);
    return [was ? { questionId, status: 'done' as const, correct: was.correct, confidence: was.confidence } : { ...a, questionId }];
  });
}

/** The end's heading once the server has the finish: "Read, 4 of 6 right", from the server's own count. */
export const endHeading = (s: Pick<TopicSummary, 'checksAnswered' | 'checksRight'>): string => (s.checksAnswered > 0 ? `Read, ${s.checksRight} of ${s.checksAnswered} right` : 'Read');

/**
 * What becomes of the checks she missed. Recall asks them the day after they were answered, the ones she was sure of
 * first (learning's card priorities). "Tomorrow" is said only when every one was answered in this sitting; the order,
 * only when some were sure and some guessed. Null: none missed.
 */
export function missedLine(missed: number, answers: readonly Pick<Answer, 'status' | 'correct' | 'confidence' | 'answeredAt'>[]): string | null {
  if (missed < 1) return null;
  const wrong = answers.filter((a) => a.status === 'done' && a.correct === false);
  const known = wrong.length === missed;
  const today = known && wrong.every((a) => a.answeredAt);
  const sure = known ? wrong.filter((a) => a.confidence === 'sure').length : 0;
  const who = missed === 1 ? 'The one you missed comes' : missed === 2 ? 'Both you missed come' : `The ${missed} you missed come`;
  const order = sure > 0 && sure < missed ? `, first the one${sure > 1 ? 's' : ''} you were sure of` : '';
  return `${who} back ${today ? 'tomorrow' : 'in recall'}${order}.`;
}

export const missedLink = (missed: number): string => (missed === 1 ? 'Go back to the one you missed' : `Go back to the ${missed} you missed`);

/** The note to go on with, and how it stands to today's plan. */
export interface NextNote {
  line: string;
  topic: Pick<TodayTopic, 'slug' | 'title' | 'minutes'>;
}

/** What Today offers after this note (board ReaderPhoneEnd): never this same note; null when it offers none. */
export function nextNote(today: Pick<Today, 'status' | 'session' | 'next'> | null, slug: string): NextNote | null {
  if (!today) return null;
  const topic = today.status === 'ready' ? today.session?.topic : today.next;
  if (!topic || topic.slug === slug) return null;
  const line = today.status === 'ready' ? 'Today’s note is next' : today.status === 'doneToday' ? 'That was today’s reading. Tomorrow’s note:' : 'Next on your path';
  return { line, topic };
}
