import { type DayWork, pushText } from './message';

/**
 * Which nudge goes on a day, and its words (R1-213, D-97 "Comeback replaces, win joins"). Still one message a day:
 * - day 3 or day 7 away, with comeback on and a phone that push reaches: the comeback push goes instead of the
 *   reminder (never on WhatsApp); after day 7 nothing goes until she opens the app (the gate's AWAY). A phone push
 *   cannot reach keeps the reminder, on WhatsApp if she chose it (the day-7 message is the last before silence).
 * - a win of yesterday (a part finished, a 7-day or 30-day streak), with wins on and a phone push reaches: a line at
 *   the head of that day's reminder push; with nothing to do today, the win goes alone, as a push.
 * Pure. The words state only her own facts and never guilt (lean plan rule 6).
 */

/** The kinds a day's row records (engagement.reminders.kind). */
export type NudgeKind = 'reminder' | 'comeback' | 'win';

/** The away days on which the comeback push goes. */
export const COMEBACK_DAYS: readonly number[] = [3, 7];

/** Yesterday's win, as path says it (path's NudgeWin). */
export type Win = { kind: 'part'; number: number | null; part: string; notes: number } | { kind: 'streak'; days: number };

export interface NudgeInput {
  /** Reading days away (days off not counted); 0 when seen today or yesterday. */
  away: number;
  /** What is left for her today; null: nothing. */
  work: DayWork | null;
  win: Win | null;
  /** The topic after today's, for a win that goes alone ("Next: …"). */
  next: string | null;
  comeback: boolean;
  wins: boolean;
  /** Her reminder's channels (WhatsApp already off when she replied STOP). */
  push: boolean;
  /** A phone of hers is registered for push: only then do comeback and wins replace or join anything. */
  reachable: boolean;
  whatsapp: boolean;
  name: string | null;
  /** Rx's line for the reminder or comeback push (R1-214), filled and checked; null or absent: the fixed words. */
  line?: string | null;
}

export interface Nudge {
  kind: NudgeKind;
  /** The push to send; null: none. */
  push: { title: string; body: string } | null;
  /** Whether the WhatsApp reminder goes (only the daily reminder ever does). */
  whatsapp: boolean;
}

/** The day's nudge, or null when nothing goes (nothing to do and no win to tell). */
export function nudgeOf(i: NudgeInput): Nudge | null {
  const pushes = i.push && i.reachable;
  if (pushes && i.comeback && COMEBACK_DAYS.includes(i.away)) {
    if (!i.work) return null;
    const fixed = comebackText(i.work);
    return { kind: 'comeback', push: i.line ? { ...fixed, body: i.line } : fixed, whatsapp: false };
  }
  const win = i.wins && pushes ? i.win : null;
  if (i.work) {
    const fixed = i.push ? pushText(i.name, i.work) : null;
    const push = fixed && i.line ? { ...fixed, body: i.line } : fixed;
    return { kind: 'reminder', push: push && win ? { ...push, body: `${winTitle(win)}. ${push.body}` } : push, whatsapp: i.whatsapp };
  }
  return win ? { kind: 'win', push: { title: winTitle(win), body: winBody(win, i.next) }, whatsapp: false } : null;
}

/** "Part 2 done: Infectious diseases", "A 7-day streak". */
export function winTitle(w: Win): string {
  return w.kind === 'part' ? `Part${w.number !== null ? ` ${w.number}` : ''} done: ${w.part}` : `A ${w.days}-day streak`;
}

/** A win's push when it goes alone: what she did, then what comes next. */
export function winBody(w: Win, next: string | null): string {
  const then = next ? ` Next: ${next}.` : '';
  return w.kind === 'part' ? `${w.notes === 1 ? 'You read its note.' : `You read all ${w.notes} notes in it.`}${then}` : `${w.days} reading days, one day at a time.${then}`;
}

/**
 * "Pick up where you are": one small step, from her real Today. It claims nothing about the plan (Today may still say
 * she is behind it, PR 232 review M2).
 */
export function comebackText(w: DayWork): { title: string; body: string } {
  const cards = `${w.cards} ${w.cards === 1 ? 'card' : 'cards'}`;
  const step = w.topic
    ? `One ${w.topic.minutes}-minute note is ready: ${w.topic.title}${w.cards ? `, and ${cards} to recall` : ''}.`
    : `${cards} to recall, about ${w.cardMinutes} min.`;
  return { title: 'Pick up where you are', body: step };
}
