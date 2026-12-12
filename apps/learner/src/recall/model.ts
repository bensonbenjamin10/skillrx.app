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

/** A card the doctor set aside in this session: its turns still to rate, kept so "Undo" puts them back. */
export interface Aside {
  id: string;
  turns: RecallCard[];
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
  /** Cards set aside on this screen: out of the queue and out of every count (the server leaves them out after a reload). */
  aside: Aside[];
}

export const startRun = (t: RecallToday): RecallRun => ({ sessionId: t.sessionId, date: t.date, earlier: t.rated, queue: t.cards, answered: t.answered, revealed: false, given: [], aside: [] });

/** One rating of the session, from the server (`earlier`) or this screen (with its card). */
type Turn = { answerId: string; cardId: string; rating: RecallRating; card: RecallCard | null };

/**
 * The session's ratings in order: the server's from before this screen opened, then this screen's (a rating kept on
 * the device and already recorded is counted once, by its answer id). A card set aside is left out.
 */
function turns(r: RecallRun): Turn[] {
  const here = new Set(r.given.map((g) => g.answerId));
  const out = new Set(r.aside.map((a) => a.id));
  const all: Turn[] = [...r.earlier.filter((e) => !here.has(e.answerId)).map((e) => ({ ...e, card: null })), ...r.given.map((g) => ({ answerId: g.answerId, cardId: g.card.id, rating: g.rating, card: g.card }))];
  return all.filter((t) => !out.has(t.cardId));
}

/** How many cards of the session the doctor has rated (a card asked again counts once; set-aside cards not at all). */
export const ratedCards = (r: RecallRun): number => new Set(turns(r).map((t) => t.cardId)).size;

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

/**
 * "Recall · 3 of 6" and the bar: the turn on screen of every turn in the session, and the bar's share is the turns
 * RATED (33% while card 3 of 6 is on screen). A forgotten card asked again grows the total, and the count says why, so
 * it is never a silent jump: `later` the turns still to come that are a card asked again ("· 1 again at the end"),
 * `back` those already reached, the one on screen included ("7 of 7 · 1 came back").
 */
export function progress(r: RecallRun): { at: number; of: number; fraction: number; back: number; later: number } {
  const done = turns(r);
  const order = [...done.map((t) => t.cardId), ...r.queue.map((c) => c.id)];
  const seen = new Set<string>();
  let back = 0;
  let later = 0;
  order.forEach((id, i) => {
    if (seen.has(id)) {
      if (i <= done.length) back += 1;
      else later += 1;
    }
    seen.add(id);
  });
  const of = order.length;
  return { at: Math.min(of, done.length + 1), of, fraction: of ? done.length / of : 1, back, later };
}

/**
 * Sets the card on screen (or any card of the session) aside: its turns leave the queue and its ratings every count,
 * as the server will (POST /v1/cards/:id/suspend). Kept in `aside` so {@link takeBack} can undo it.
 */
export function setAside(r: RecallRun, cardId: string): RecallRun {
  const gone = r.queue.filter((c) => c.id === cardId);
  if (r.aside.some((a) => a.id === cardId)) return r;
  const onScreen = r.queue[0]?.id === cardId;
  return { ...r, queue: r.queue.filter((c) => c.id !== cardId), aside: [...r.aside, { id: cardId, turns: gone }], revealed: onScreen ? false : r.revealed };
}

/** Undoes {@link setAside}: the card's turns come back first, so the doctor sees it again at once. */
export function takeBack(r: RecallRun, cardId: string): RecallRun {
  const a = r.aside.find((x) => x.id === cardId);
  if (!a) return r;
  return { ...r, queue: [...a.turns, ...r.queue], aside: r.aside.filter((x) => x !== a), revealed: a.turns.length ? false : r.revealed };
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

/**
 * A rating the server refused for good, of a card the doctor set aside meanwhile (the two raced during an outage: the
 * card was suspended before the queued rating reached the server, which then answered 409 CARD_HELD_BACK). It was
 * never recorded, so it leaves `given`: taken back, the card counts as unrated, as the server has it.
 */
export function unrecorded(r: RecallRun, answerId: string): RecallRun {
  const g = r.given.find((x) => x.answerId === answerId);
  if (!g || !r.aside.some((a) => a.id === g.card.id)) return r;
  return { ...r, given: r.given.filter((x) => x !== g), answered: Math.max(0, r.answered - 1) };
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

const FORGOT_HINT: Record<ForgotNext, string> = { again: 'today', tomorrow: 'tomorrow', next: 'next recall' };

/**
 * The line under each rating button (board "Recall"), short enough for a third of a 320 phone on one line ("today",
 * "tomorrow", "3 days": round 3, A3-08); `forgot` from the same rule as the queue (`forgotNext`).
 */
export function ratingHint(rating: RecallRating, card: RecallCard, forgot: ForgotNext = 'again'): string {
  if (rating === 'forgot') return FORGOT_HINT[forgot];
  if (rating === 'hard') return 'tomorrow';
  return inDays(card.gotItInDays).replace(/^in /, '');
}

/**
 * How a rating button is drawn once the answer is open: Rx's suggestion is the one filled button. With no verdict (the
 * doctor just showed the answer, or Rx could not check) all three are outline, whatever the card's chip says: a filled
 * "Got it" under "Missed · a guess" reads as advice nobody gave (round 3, A3-06).
 */
export function ratingVariant(rating: RecallRating, suggested: RecallRating | null): 'primary' | 'secondary' {
  return suggested !== null && rating === suggested ? 'primary' : 'secondary';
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

/**
 * A short name for a card on the done screen and in Rx's line (board "Recall done" revision 2: "Colonoscopy took a
 * second try"): a pearl, mnemonic or trap by its subject; a quick check or a written card by its topic (its answer can
 * read oddly as a name, "3 weeks took a second try", and its prompt is too long). Never "Your … question".
 */
export function cardName(card: RecallCard): string {
  if (card.source.kind !== 'block') return card.topicTitle;
  const parts = plain(card.front).split(' · ');
  const name = card.blockType === 'mnemonic' ? parts[0]! : (parts[1] ?? parts[0]!);
  return name.length > 60 ? `${name.slice(0, 57).trimEnd()}…` : name;
}

export interface DoneSummary {
  /** Cards rated in today's session (set-aside ones aside): before this screen opened (the server's word) and on it. */
  cards: number;
  /** Rated anything but forgot the first time they came up. */
  firstTry: number;
  /** Forgotten at first, then remembered when they came back in the session. */
  secondTry: number;
  line: string;
  /** Rx's line: the card that moved furthest out, when it moved a week or more. */
  rx: string | null;
}

/** Back tomorrow after hard; after a forgot the card is on the first rung, so got it brings it back in 3 days. */
const backAfter = (rating: RecallRating): string => (rating === 'hard' ? 'tomorrow' : inDays(FIRST_GOT_IT_DAYS));

function secondTryLine(n: number, only: Turn | undefined): string {
  if (n > 1) return `${n} took a second try, so they’re back within ${FIRST_GOT_IT_DAYS} days.`;
  const name = only?.card ? cardName(only.card) : 'One card';
  return `${name} took a second try, so it’s back ${only ? backAfter(only.rating) : 'soon'}.`;
}

/**
 * The done screen (board "Recall done", revision 2): what came back, built from the whole session (the server's
 * `rated` and this screen's ratings), "All 6 cards remembered. Colonoscopy took a second try, so it's back tomorrow.", the
 * tiles first try / second try, and the card that moved furthest.
 */
export function summary(r: RecallRun): DoneSummary {
  const byCard = new Map<string, Turn[]>();
  for (const t of turns(r)) byCard.set(t.cardId, [...(byCard.get(t.cardId) ?? []), t]);
  const runs = [...byCard.values()];
  const cards = runs.length;
  const firstTry = runs.filter((x) => x[0]!.rating !== 'forgot').length;
  const second = runs.filter((x) => x[0]!.rating === 'forgot' && x[x.length - 1]!.rating !== 'forgot');
  const notYet = runs.filter((x) => x[x.length - 1]!.rating === 'forgot').length;
  const parts: string[] = [];
  if (!cards) parts.push("You’ve rated today’s cards. Each one comes back on its day.");
  else if (!notYet) parts.push(cards === 1 ? '1 card remembered.' : cards === 2 ? 'Both cards remembered.' : `All ${cards} cards remembered.`);
  else parts.push(`${cards - notYet} of ${cards} cards remembered.`);
  if (second.length) parts.push(secondTryLine(second.length, second.length === 1 ? second[0]![second[0]!.length - 1] : undefined));
  if (notYet) parts.push(notYet === 1 ? "The one that didn’t is back tomorrow." : `The ${notYet} that didn’t are back tomorrow.`);
  const out = new Set(r.aside.map((a) => a.id));
  const best = r.given.filter((g) => g.rating === 'gotIt' && !out.has(g.card.id)).sort((a, b) => b.card.gotItInDays - a.card.gotItInDays)[0];
  const rx = best && best.card.gotItInDays >= 7 ? `${cardName(best.card)} came back again. It moves to ${inDays(best.card.gotItInDays).replace(/^in /, '')} from now.` : null;
  return { cards, firstTry, secondTry: second.length, line: parts.join(' '), rx };
}
