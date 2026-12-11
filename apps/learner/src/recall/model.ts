import { readingDate, type RecallCard, type RecallRated, type RecallRating, type RecallToday, type Span } from '@skillrx/contracts';
import type { KeptRating } from './ratings';

/**
 * Daily recall on the device (boards "Recall", "Recall done", "Recall, web"; canon 07 part 7): one card at a time, the
 * answer shown on a tap, then forgot / hard / got it. The server owns the session and the schedule; this is the screen's
 * own state, pure so it can be tested. A rating moves on at once (offline too); a `forgot` card is put back at the end
 * as the server will (at most {@link MAX_AGAIN} times a session), and the server's answer corrects that guess.
 */

/** How many times the server puts a forgotten card back at the end of one session (learning.md). */
export const MAX_AGAIN = 2;
/** A forgotten card goes back to the first rung, so got it next time brings it back in 3 days (learning.md). */
const FIRST_GOT_IT_DAYS = 3;
const forgotten = (c: RecallCard): RecallCard => ({ ...c, gotItInDays: FIRST_GOT_IT_DAYS });

/** One rating given on this screen. */
export interface Given {
  answerId: string;
  card: RecallCard;
  rating: RecallRating;
  /** Whether the card comes back later in this session: guessed at once, then the server's word. */
  again: boolean;
}

export interface RecallRun {
  sessionId: string | null;
  /** The session's reading day: a rating after it has turned (6 am) is a late one, and puts no card back. */
  date: string;
  /** Ratings the server had recorded in this session before this screen opened (a reload, another device), oldest first. */
  earlier: RecallRated[];
  /** Turns still to rate, in order; the first is on screen. */
  queue: RecallCard[];
  /** Turns rated in this session, before this screen opened and on it. */
  answered: number;
  revealed: boolean;
  given: Given[];
}

export const startRun = (t: RecallToday): RecallRun => ({ sessionId: t.sessionId, date: t.date, earlier: t.rated, queue: t.cards, answered: t.answered, revealed: false, given: [] });

/** Whether the session is still today's on this device's clock and zone (the zone the doctor's day is cut in). */
export const sessionIsToday = (r: RecallRun, now: Date, tz: string): boolean => readingDate(now, tz) === r.date;

/** What `forgot` does to the card on screen: back at the end today; tomorrow (put back twice already); or, in a late session, the next recall. */
export type ForgotNext = 'again' | 'tomorrow' | 'next';

/** How many times the server put the card back in this session: before this screen opened, and on it. */
const timesBack = (r: RecallRun, cardId: string): number =>
  Math.min(MAX_AGAIN, r.earlier.filter((e) => e.cardId === cardId && e.rating === 'forgot').length) + r.given.filter((g) => g.card.id === cardId && g.again).length;

/** The server's rule for a `forgot` of the card on screen (learning.md), so the hint and the queue say the same. */
export function forgotNext(r: RecallRun, today: boolean): ForgotNext {
  const card = r.queue[0];
  if (!today) return 'next';
  return card && timesBack(r, card.id) >= MAX_AGAIN ? 'tomorrow' : 'again';
}

export const current = (r: RecallRun): RecallCard | null => r.queue[0] ?? null;
export const isDone = (r: RecallRun): boolean => r.sessionId !== null && r.queue.length === 0;
export const reveal = (r: RecallRun): RecallRun => (r.queue.length ? { ...r, revealed: true } : r);

/** "Recall · 3 of 6" and the bar: the turn on screen of every turn in the session. */
export function progress(r: RecallRun): { at: number; of: number; fraction: number } {
  const of = r.answered + r.queue.length;
  return { at: Math.min(of, r.answered + 1), of, fraction: of ? r.answered / of : 1 };
}

/**
 * Rates the card on screen: it leaves the queue; `forgot` puts it back at the end unless it already came back twice or
 * the session is no longer today's (`today` false: the server records a late rating but asks nothing again).
 */
export function rate(r: RecallRun, rating: RecallRating, answerId: string, today = true): RecallRun {
  const card = r.queue[0];
  if (!card || !r.revealed) return r;
  const again = rating === 'forgot' && forgotNext(r, today) === 'again';
  const rest = r.queue.slice(1);
  return { ...r, queue: again ? [...rest, forgotten(card)] : rest, answered: r.answered + 1, revealed: false, given: [...r.given, { answerId, card, rating, again }] };
}

/**
 * Ratings of this session still waiting on the device (given offline, not yet recorded): their cards are taken out as
 * if just rated, so a reopened recall does not ask them again before the ratings reach the server.
 */
export function applyKept(r: RecallRun, kept: readonly KeptRating[], today = true): RecallRun {
  let run = r;
  for (const k of kept) {
    const at = k.sessionId === run.sessionId ? run.queue.findIndex((c) => c.id === k.cardId) : -1;
    if (at < 0) continue;
    const card = run.queue[at]!;
    run = rate({ ...run, queue: [card, ...run.queue.filter((_, i) => i !== at)], revealed: true }, k.rating, k.answerId, today);
  }
  return { ...run, revealed: r.revealed && run === r };
}

/** The server's word on a rating: a card guessed to come back that will not leaves the queue, and the other way round. */
export function settle(r: RecallRun, answerId: string, again: boolean): RecallRun {
  const g = r.given.find((x) => x.answerId === answerId);
  if (!g || g.again === again) return r;
  const given = r.given.map((x) => (x === g ? { ...x, again } : x));
  if (again) return { ...r, given, queue: [...r.queue, forgotten(g.card)] };
  // Its later turn goes, unless the doctor already has it on screen with the answer shown.
  const at = r.queue.map((c) => c.id).lastIndexOf(g.card.id);
  if (at < 0 || (at === 0 && r.revealed)) return { ...r, given };
  return { ...r, given, queue: r.queue.filter((_, i) => i !== at) };
}

export const plain = (spans: readonly Span[]): string => spans.map((s) => s.text).join('');

/**
 * A question card's back as the board draws it: the right answer ("C. 3 weeks") over why it is right, split where the
 * server joins them (a lone " · " run). Any other card's back is one piece.
 */
export function splitBack(card: RecallCard): { answer: Span[]; why: Span[] | null } {
  const at = card.source.kind === 'question' ? card.back.findIndex((s) => s.text === ' · ') : -1;
  if (at <= 0) return { answer: card.back, why: null };
  const why = card.back.slice(at + 1);
  return { answer: card.back.slice(0, at), why: why.length ? why : null };
}

/** "tomorrow", "in 3 days", "in a week" (the hint under Got it, Rx's line on the done screen). */
export function inDays(n: number): string {
  if (n === 1) return 'tomorrow';
  if (n === 7) return 'in a week';
  if (n === 14) return 'in two weeks';
  return `in ${n} days`;
}

const FORGOT_HINT: Record<ForgotNext, string> = { again: 'again today', tomorrow: 'tomorrow', next: 'next recall' };

/** The line under each rating button (board "Recall"); `forgot` from the same rule as the queue (`forgotNext`). */
export function ratingHint(rating: RecallRating, card: RecallCard, forgot: ForgotNext = 'again'): string {
  if (rating === 'forgot') return FORGOT_HINT[forgot];
  if (rating === 'hard') return 'tomorrow';
  return inDays(card.gotItInDays);
}

/** Why the card is here, on its chip: amber for a miss (amber means misses and traps), quiet for the note's cards. */
export function chipOf(card: RecallCard): { label: string; tone: 'miss' | 'note'; kind: string | null } {
  const quick = card.source.kind === 'question' ? 'Quick check' : null;
  if (card.origin === 'sureWrong') return { label: 'Missed · you were sure', tone: 'miss', kind: quick };
  if (card.origin === 'missed') return { label: 'Missed · a guess', tone: 'miss', kind: quick };
  if (card.origin === 'guessed') return { label: 'Right · a guess', tone: 'note', kind: quick };
  if (card.blockType === 'trap') return { label: 'Where people go wrong', tone: 'miss', kind: null };
  if (card.blockType === 'pearl') return { label: 'Pearl', tone: 'note', kind: null };
  if (card.blockType === 'mnemonic') return { label: 'Mnemonic', tone: 'note', kind: null };
  return { label: 'From your note', tone: 'note', kind: null };
}

/** A short name for a card in Rx's line: a pearl, mnemonic or trap by its subject, a written card by its prompt in quotes. */
export function cardName(card: RecallCard): string {
  if (card.source.kind === 'question') return `Your ${card.topicTitle} question`;
  const text = plain(card.front);
  if (card.source.kind === 'card') return text.length <= 60 ? `“${text}”` : `One of your ${card.topicTitle} cards`;
  const parts = text.split(' · ');
  const name = card.blockType === 'mnemonic' ? parts[0]! : (parts[1] ?? parts[0]!);
  return name.length > 60 ? `${name.slice(0, 57).trimEnd()}…` : name;
}

export interface DoneSummary {
  /** Cards rated in today's session: before this screen opened (the server's word) and on it. */
  cards: number;
  /** Of those, rated anything but forgot the first time they came up. */
  remembered: number;
  forgot: number;
  line: string;
  /** Rx's line: the card that moved furthest out, when it moved a week or more. */
  rx: string | null;
}

/** The done screen (board "Recall done"): what came back, what was asked again, and the card that moved furthest. */
export function summary(r: RecallRun): DoneSummary {
  // The whole session in order: the server's ratings from before this screen, then this screen's (a rating kept on the
  // device and already recorded is counted once, by its answer id).
  const here = new Set(r.given.map((g) => g.answerId));
  const all = [...r.earlier.filter((e) => !here.has(e.answerId)), ...r.given.map((g) => ({ answerId: g.answerId, cardId: g.card.id, rating: g.rating }))];
  const first = new Map<string, RecallRating>();
  for (const g of all) if (!first.has(g.cardId)) first.set(g.cardId, g.rating);
  const cards = first.size;
  const forgot = new Set(all.filter((g) => g.rating === 'forgot').map((g) => g.cardId)).size;
  const remembered = [...first.values()].filter((x) => x !== 'forgot').length;
  let line: string;
  if (!cards) line = "You've rated today's cards. Each one comes back on its day.";
  else if (!forgot) line = cards === 1 ? 'It came back.' : `All ${cards} came back.`;
  else line = `${remembered} of ${cards} came back. ${forgot === 1 ? 'The one you forgot was' : `The ${forgot} you forgot were`} asked again at the end.`;
  const best = r.given.filter((g) => g.rating === 'gotIt').sort((a, b) => b.card.gotItInDays - a.card.gotItInDays)[0];
  const rx = best && best.card.gotItInDays >= 7 ? `${cardName(best.card)} came back again. It moves to ${inDays(best.card.gotItInDays).replace(/^in /, '')} from now.` : null;
  return { cards, remembered, forgot, line, rx };
}
