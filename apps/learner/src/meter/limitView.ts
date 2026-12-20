import type { Meter, Today } from '@skillrx/contracts';
import { clockLabel } from './model';

/**
 * The daily limit's words and choices (R1-179; boards "Daily limit", D-89): the notes list's grey panel and clock chips,
 * the preview's line, the limit sheet's lead and the note's top bar at the limit. Pure, so every rule is tested; the
 * components only draw it. The minutes and the reset come from the server's meter (`GET /v1/meter`), never the app.
 */

/** The limit as the Library shows it: today's free minutes (null: not known) and when they come back. */
export interface LibraryLimit {
  minutes: number | null;
  resetsAt: string | null;
}

/** The server's meter at its limit, as the Library shows it; null when free reading is left, with a plan, or unknown. */
export function libraryLimitOf(m: Pick<Meter, 'state' | 'allowanceSeconds' | 'resetsAt'> | null): LibraryLimit | null {
  if (m?.state !== 'limit') return null;
  const minutes = Math.round(m.allowanceSeconds / 60);
  return { minutes: minutes > 0 ? minutes : null, resetsAt: m.resetsAt };
}

/** The reset time on this device's clock ("4 am", rule 2), or null when the server sent none. */
export function resetClock(resetsAt: string | null): string | null {
  if (!resetsAt) return null;
  const at = new Date(resetsAt);
  return Number.isNaN(at.getTime()) ? null : clockLabel(at);
}

/** "Today’s 15 free minutes are used" (rule 1); without a number when the server allows none or did not say. */
export function usedLine(minutes: number | null): string {
  return minutes ? `Today’s ${minutes} free minutes are used` : 'Today’s free minutes are used';
}

/** The panel's second line (rule 1): "Notes open again at 4 am. Your place is saved." */
export function reopenLine(resetsAt: string | null): string {
  const at = resetClock(resetsAt);
  return `${at ? `Notes open again at ${at}` : 'Notes open again when your free time resets'}. Your place is saved.`;
}

/** The note row's chip (rule 2): the reset time alone ("4 am"); null leaves the row's chevron. */
export const chipLabel = (l: LibraryLimit | null): string | null => (l ? (resetClock(l.resetsAt) ?? 'Later') : null);

/** The preview's line where Open was (rule 4): "Opens at 4 am. Today’s 15 free minutes are used." */
export function previewLine(l: LibraryLimit): string {
  const at = resetClock(l.resetsAt);
  return `${at ? `Opens at ${at}` : 'Opens when your free time resets'}. ${usedLine(l.minutes)}.`;
}

/** The note's top bar at the limit (rule 9): "Back at 4 am" in the time slot. */
export function backAtLabel(resetsAt: string | null): string {
  const at = resetClock(resetsAt);
  return at ? `Back at ${at}` : 'Back later';
}

/** Recall's words: "Recall 8 cards now · free" on a button (rules 5, 11), "Recall 8 cards · free" in the panel (rule 1). */
export function recallLabel(due: number, now: boolean): string {
  return `Recall ${due} ${due === 1 ? 'card' : 'cards'}${now ? ' now' : ''} · free`;
}

/** Rule 5's line under Recall. */
export const RECALL_FREE = 'Recall never uses your free minutes.';
/** Rule 5's divider between Recall and the plans. */
export const READ_ON = 'or read on with a plan';
/**
 * Rule 7: where the store does not sell yet, this line and no button ("Checkout opens soon" is never a button). The
 * spec's words are the app's; the web says "here", since it is not the app (review L4).
 */
export const buySoonLine = (web: boolean): string => (web ? 'Buying a plan here opens soon.' : 'Buying a plan in the app opens soon.');

/**
 * Which button leads on the limit sheet (rules 5 to 7). Cards due: Recall leads (filled) and the plan button is
 * outlined. None due: the plan button leads (filled) where the store sells. Wherever it does not sell yet: no plan
 * button, only `buySoonLine`. `due` null: the count is still coming, so nothing is drawn yet that might change.
 */
export type BuyLook = 'filled' | 'outlined' | 'line' | 'wait';
export function limitLead(due: number | null, canBuy: boolean): { recall: boolean; buy: BuyLook } {
  if (due === null) return { recall: false, buy: 'wait' };
  if (!canBuy) return { recall: due > 0, buy: 'line' };
  return { recall: due > 0, buy: due > 0 ? 'outlined' : 'filled' };
}

/**
 * What the Library needs from Today at the limit: the cards due (Recall is free, rules 5 and 11). Which notes are held is
 * not Today's to say: each Library row carries billing's `metered` (R1-186), kept by `meteredNotes`.
 */
export interface LimitDay {
  due: number;
}
export function limitDayOf(t: Pick<Today, 'recall'> | null): LimitDay {
  return { due: t?.recall?.cards ?? 0 };
}

/**
 * Whether reading a note counts against the free minutes, as billing last said on a Library row (`LibraryNoteRow.metered`,
 * R1-186); true for a note no row has said (the app never promises free reading the server may refuse).
 */
export type Metered = (slug: string) => boolean;
export const everyMetered: Metered = () => true;

/**
 * Whether a note in the Library is held at the limit: only while the server's meter says limit (`l`), and only a note
 * whose reading is metered. Never from `metered` alone: a plan holder's rows may read true from an older server, and a
 * doctor with free time left is never held.
 */
export const heldAtLimit = (slug: string, l: LibraryLimit | null, metered: Metered): boolean => l !== null && metered(slug);

/** "Free reading is back at 4 am" (rule 11 and the sheet's line, D-89). */
export function backLine(resetsAt: string | null): string {
  const at = resetClock(resetsAt);
  return at ? `Free reading is back at ${at}` : 'Free reading comes back when your daily free time resets';
}

/**
 * Where the note stops at the limit (rule 11): "You finished this section. Free reading is back at 4 am." A note with
 * nothing open says when it opens.
 */
export function stopLine(nothingOpen: boolean, resetsAt: string | null): string {
  const back = backLine(resetsAt);
  return nothingOpen ? `${back}. This note opens then.` : `You finished this section. ${back}.`;
}

/**
 * What the plans sheet draws in its middle and foot (rules 5 to 7, and the plans' own states). `recall`: Recall leads
 * (`show`), or the count is not known yet (`wait`: the middle is one skeleton, so nothing is drawn that could change).
 * `button`: the plan button and how it looks, or none. `held`: the doctor's open web plan or grant is said in the
 * button's place, in browse and at the limit (review M3). `foot`: the lines under it.
 */
export interface SheetLook {
  recall: 'show' | 'none' | 'wait';
  button: 'filled' | 'outlined' | null;
  held: boolean;
  foot: 'waiting' | 'buySoon' | 'lines' | null;
}
export function sheetLook(o: { limit: boolean; due: number | null; canBuy: boolean; waiting: boolean; unreachable: boolean; held: boolean }): SheetLook {
  if (o.limit && o.due === null) return { recall: 'wait', button: null, held: false, foot: null };
  const lead = limitLead(o.limit ? o.due : 0, o.canBuy || o.waiting);
  const recall = lead.recall ? 'show' : 'none';
  if (o.unreachable) return { recall, button: null, held: false, foot: null };
  if (o.held) return { recall, button: null, held: true, foot: null };
  const button = lead.buy === 'filled' || lead.buy === 'outlined' ? lead.buy : null;
  return { recall, button, held: false, foot: o.waiting ? 'waiting' : o.limit && !o.canBuy ? 'buySoon' : 'lines' };
}

/** Taps within this long past the reset open the note (the reader asks the server); later, a limit still said holds. */
export const RESET_GRACE_MS = 60_000;
/** How long the list waits for the meter and Today before it draws what it knows (the api-client retries for 30 s). */
export const LIMIT_HOLD_MS = 4_000;
const MAX_TIMER = 2_147_000_000;

/** Milliseconds until the reset, at least 0 (the limit sheet closes then, review L7). */
export const untilReset = (resetsAt: string, now: number): number => Math.min(MAX_TIMER, Math.max(0, Date.parse(resetsAt) - now));

/**
 * When the Library reads the meter again at the limit (review L1): a second past the reset; once it has passed and
 * the server still says limit (this device's clock is ahead), again after 30 s, 60 s, 120 s and so on, at most 10 min.
 * `tries`: reads made past this reset.
 */
export function nextReadIn(resetsAt: string, now: number, tries: number): number {
  const ahead = Date.parse(resetsAt) - now;
  if (ahead > 0) return Math.min(MAX_TIMER, ahead + 1000);
  return Math.min(600_000, 30_000 * 2 ** Math.max(0, tries - 1));
}

/**
 * The stop's buttons at the limit (rule 11): Recall (when cards are due) and See plans, drawn together once the count
 * is known, so Recall is never put in above See plans (review H1). Null: the count is still coming.
 */
export function stopButtons(due: number | null): { recall: boolean; plans: true } | null {
  return due === null ? null : { recall: due > 0, plans: true };
}

/** The top bar's time slot: "14 min left" in 76 (A21); at the limit "Back at 4 am" with a clock in one fixed width (L5). */
export const TIME_SLOT = 76;
export const BACK_SLOT = 112;
export function barSlot(o: { listening: boolean; paused: boolean; backAt: string | null; minutesLeft: number }): { text: string; clock: boolean; width: number; lit: boolean } {
  if (o.listening) return { text: o.paused ? 'Paused' : 'Listening', clock: false, width: TIME_SLOT, lit: true };
  if (o.backAt) return { text: o.backAt, clock: true, width: BACK_SLOT, lit: false };
  return { text: `${o.minutesLeft} min left`, clock: false, width: TIME_SLOT, lit: false };
}
