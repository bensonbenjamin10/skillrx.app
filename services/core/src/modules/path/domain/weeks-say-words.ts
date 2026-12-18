import { WEEKS_SAY_PER_DAY, type WeeksOccasion } from '@skillrx/contracts';
import { dayFar } from './weeks-view';

/**
 * The sentences of Plan with Rx when the doctor types (board PlanStates, P9), pure. The model writes none of them:
 * each is built here from what its reply was read as. Words the board does not hold are marked, and were sent to
 * the design thread.
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

/** "Neurology" → "neurology" inside a sentence; a name that opens with capitals ("GI", "HIV medicine") stays. */
export const inSentence = (title: string): string => (/^[A-Z][a-z]/.test(title) ? title[0]!.toLowerCase() + title.slice(1) : title);

/** "Which nights?" (the board); "How long on those days?" is question 2's own title. */
export function askLine(missing: 'days' | 'minutes', occasion: WeeksOccasion | null, count: number): string {
  const noun = occasion === 'nights' ? 'night' : 'day';
  if (missing === 'days') return `Which ${noun}s?`;
  return count === 1 ? `How long on that ${noun}?` : `How long on those ${noun}s?`;
}

/**
 * "A new exam date changes your whole goal, so it goes through Your goal. Choose June 2027 there." The board ends
 * "I've opened it with June 2027. Pick the day there.", which comes back when Your goal can open with the month
 * chosen (it cannot yet; the design thread's wording until then, 14 Dec 2026; the month and year still go on the
 * wire). With no month said, the first sentence alone; the stage and the daily time have their own (not on the board).
 */
export function goalLine(field: 'exam' | 'stage' | 'daily', month: number | null, year: number | null): string {
  if (field === 'stage') return 'Your stage is part of your goal, so it changes in Your goal.';
  if (field === 'daily') return 'Your daily time is part of your goal, so it changes in Your goal. Here I can make single days shorter, longer or off.';
  const lead = 'A new exam date changes your whole goal, so it goes through Your goal.';
  return month === null || year === null ? lead : `${lead} Choose ${MONTHS[month - 1]} ${year} there.`;
}

/** The year of a month she named without one: the next such month after today. */
export const yearOf = (month: number, today: string): number => Number(today.slice(0, 4)) + (month > Number(today.slice(5, 7)) ? 0 : 1);

const CAN = 'give you days off, or shorten busy days';

/** "I can't make a plan of one subject yet. I can put neurology first, give you days off, or shorten busy days." (the board). */
export function cannotLine(reason: 'oneSubject' | 'outsideWindow' | 'tooMany' | 'other', w: { today: string; from: string; to: string }, part: string | null): string {
  if (reason === 'oneSubject') return `I can’t make a plan of one subject yet. I can put ${part ? inSentence(part) : 'a subject'} first, ${CAN}.`;
  // No day left before the exam, or tomorrow alone (not on the board).
  if (reason === 'outsideWindow' && w.to < w.from) return 'There is no day left to change before your exam.';
  if (reason === 'outsideWindow' && w.to === w.from) return 'I can only change tomorrow now.';
  if (reason === 'outsideWindow') return `I can only change days from tomorrow to ${dayFar(w.to, w.today)}.`;
  if (reason === 'tooMany') return 'That’s more separate days than I can set at once. Try a shorter stretch.';
  return `I can’t change that yet. I can put a topic or subject first, ${CAN}.`;
}

/** "Neurology first": the chip that offers it. */
export const firstOffer = (part: string): string => `${part} first`;

export const BUSY_NOTE = 'Your plan hasn’t changed.';
/** "Rx is busy. Try again in a minute." (the board); the day's limit has its own line (not on the board). */
export const busyLine = (today: boolean): string => (today ? `Rx has read ${WEEKS_SAY_PER_DAY} requests for you today. Pick from the choices, or type again tomorrow.` : 'Rx is busy. Try again in a minute.');
export const UNAVAILABLE_LINE = 'I couldn’t work that out this time. What you typed is kept.';
