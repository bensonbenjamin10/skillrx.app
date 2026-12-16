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
/** Rule 7: where the store does not sell yet, this line and no button ("Checkout opens soon" is never a button). */
export const BUY_SOON = 'Buying a plan in the app opens soon.';

/**
 * Which button leads on the limit sheet (rules 5 to 7). Cards due: Recall leads (filled) and the plan button is
 * outlined. None due: the plan button leads (filled) where the store sells. Wherever it does not sell yet: no plan
 * button, only `BUY_SOON`. `due` null: the count is still coming, so nothing is drawn yet that might change.
 */
export type BuyLook = 'filled' | 'outlined' | 'line' | 'wait';
export function limitLead(due: number | null, canBuy: boolean): { recall: boolean; buy: BuyLook } {
  if (due === null) return { recall: false, buy: 'wait' };
  if (!canBuy) return { recall: due > 0, buy: 'line' };
  return { recall: due > 0, buy: due > 0 ? 'outlined' : 'filled' };
}

/**
 * What the Library needs from Today at the limit: the cards due (Recall is free) and the taster, which is never metered
 * and always opens (spine step 8). The Library's rows do not say which note is the taster, so it is known only while
 * Today offers it (the session's topic or the next one).
 */
export function limitDayOf(t: Pick<Today, 'recall' | 'session' | 'next'> | null): { due: number; taster: string | null } {
  const topic = [t?.session?.topic, t?.next].find((x) => x?.taster) ?? null;
  return { due: t?.recall?.cards ?? 0, taster: topic?.slug ?? null };
}

/** Whether a note in the Library is held at the limit: every note but the taster. */
export const heldAtLimit = (slug: string, l: LibraryLimit | null, taster: string | null): boolean => l !== null && slug !== taster;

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
