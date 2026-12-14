import { addDays, daysBetween, weekday, type WeeksFits, type WeeksPreviewStep } from '@skillrx/contracts';
import { span } from './path-plan';
import { examWord } from './today';
import { dayFar, dayWord, runWord, WEEKDAYS } from './weeks-view';

/**
 * The sentences of the preview of a change to "Your weeks" (Plan with Rx), pure. They follow the approved boards
 * (P3, P4, P9), with a number where a board wrote one out: "those 3 days", as every other number of the Path is.
 * No model writes any of them: each is built from the two plans the preview laid.
 */

/** "a", "a and b", "a, b and c". */
const listed = (items: readonly string[]): string => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** Dates in order as runs of days that follow one another. */
export function runsOfDates(dates: readonly string[]): Array<{ from: string; to: string }> {
  const runs: Array<{ from: string; to: string }> = [];
  for (const d of dates) {
    const last = runs.at(-1);
    if (last && addDays(last.to, 1) === d) last.to = d;
    else runs.push({ from: d, to: d });
  }
  return runs;
}

/** A run of up to this many days is named day by day ("Tue 15, Wed 16 and Thu 17 Dec"); a longer one by its ends. */
const DAYS_NAMED = 3;
/** The names hold this many things, then "and 5 more days". */
const NAMES_HOLD = 4;

/** The days a change is about, by name: "Fri 18 Dec", "Tue 15, Wed 16 and Thu 17 Dec", "Tue 15 to Thu 31 Dec". */
export function daysLabel(dates: readonly string[]): string {
  const items = runsOfDates(dates).flatMap((r): Array<{ from: string; to: string }> => {
    const days = daysBetween(r.from, r.to) + 1;
    return days > DAYS_NAMED ? [r] : Array.from({ length: days }, (_, n) => ({ from: addDays(r.from, n), to: addDays(r.from, n) }));
  });
  const shown = items.length > NAMES_HOLD ? items.slice(0, NAMES_HOLD - 1) : items;
  const words = shown.map((item, n) => {
    const next = shown[n + 1];
    // A day drops its month when the next name is a day of the same month.
    const short = item.from === item.to && next && next.from === next.to && next.from.slice(0, 7) === item.from.slice(0, 7);
    return short ? `${WEEKDAYS[weekday(item.from)]} ${Number(item.from.slice(8))}` : runWord(item);
  });
  if (shown.length === items.length) return listed(words);
  const left = items.slice(shown.length).reduce((sum, item) => sum + daysBetween(item.from, item.to) + 1, 0);
  return `${words.join(', ')} and ${left} more ${left === 1 ? 'day' : 'days'}`;
}

/** What the doctor called the days: "day", or "night" when Rx read that in their own words. */
export type Noun = 'day' | 'night';
/** "that day", "those 3 nights". */
export const thoseWord = (count: number, noun: Noun): string => (count === 1 ? `that ${noun}` : `those ${count} ${noun}s`);
const capital = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
const topics = (n: number): string => (n === 1 ? 'one topic' : `${n} topics`);

/** What the days hold next to an ordinary day. */
export type DaysKind = 'off' | 'short' | 'long' | 'usual' | 'mixed';
export const kindOf = (minutes: readonly number[], daily: number): DaysKind =>
  minutes.every((m) => m === 0) ? 'off' : minutes.every((m) => m > 0 && m < daily) ? 'short' : minutes.every((m) => m > daily) ? 'long' : minutes.every((m) => m === daily) ? 'usual' : 'mixed';

/** The finish, and what the doctor was reading towards. */
export interface Finish {
  /** Every topic of the path, read or not ("all 48"). */
  total: number;
  /** The day the last unread topic ends on, as kept and with the change; null with nothing unread. */
  before: string | null;
  after: string | null;
  today: string;
  /** The first mock, while it is still ahead. */
  firstMock: string | null;
  exam: { name: string; date: string };
}

const what = (total: number): string => (total === 1 ? 'your topic' : total === 2 ? 'both topics' : `all ${total}`);
const ahead = (days: number): string => (days === 1 ? 'the day' : span(days));

/**
 * The first mock is the bar while the path ends by it, as kept or with the change; else the exam is. (A path that
 * already runs long past its first mock is not said to "still finish after" it.)
 */
const mockIsBar = (f: Finish, finish: string): boolean => f.firstMock !== null && finish <= f.exam.date && (finish <= f.firstMock || (f.before !== null && f.before <= f.firstMock));

/** After "you'd finish all 48 by Sat 26 Dec, ": "the day before your first mock", "2 weeks after your first mock". */
export function finishTail(f: Finish, finish: string): string {
  const exam = examWord(f.exam.name);
  if (finish > f.exam.date) return `after your ${exam} on ${dayFar(f.exam.date, f.today)}`;
  if (finish === f.exam.date) return `the day of your ${exam}`;
  if (mockIsBar(f, finish)) {
    const mock = f.firstMock!;
    return finish < mock ? `${ahead(daysBetween(finish, mock))} before your first mock` : finish === mock ? 'the day of your first mock' : `${span(daysBetween(mock, finish))} after your first mock`;
  }
  return `${ahead(daysBetween(finish, f.exam.date))} before your ${exam}`;
}

/** "You'd finish all 48 by Sat 26 Dec, the day before your first mock." */
const finishSentence = (f: Finish, finish: string): string => `You’d finish ${what(f.total)} by ${dayFar(finish, f.today)}, ${finishTail(f, finish)}.`;

/** Where the finish falls (see `WeeksFits`). */
export function fitsOf(finish: string | null, firstMock: string | null, exam: string): WeeksFits | null {
  if (!finish) return null;
  if (finish > exam) return 'afterExam';
  if (finish === exam) return 'onExam';
  if (!firstMock) return 'beforeExam';
  return finish < firstMock ? 'beforeMock' : finish === firstMock ? 'onMock' : 'afterMock';
}

/** The close of the preview's sentence: "you still finish before your first mock". */
function fitClause(f: Finish, finish: string): string {
  const exam = examWord(f.exam.name);
  const on = dayFar(finish, f.today);
  if (finish > f.exam.date) return `you ${f.before !== null && f.before > f.exam.date ? 'still ' : ''}finish after your ${exam}, on ${on}`;
  if (finish === f.exam.date) return `you finish on the day of your ${exam}`;
  if (mockIsBar(f, finish)) {
    const mock = f.firstMock!;
    if (finish > mock) return `you finish after your first mock, on ${on}`;
    return finish === mock ? 'you finish on the day of your first mock' : `you ${f.before !== null && f.before < mock ? 'still ' : ''}finish before your first mock`;
  }
  return `you ${f.before !== null && f.before < f.exam.date ? 'still ' : ''}finish before your ${exam}`;
}

/** How far the topics move, in days (later is positive): "a day or two", "up to 5 days later", "3 days earlier". */
export interface Shifts {
  count: number;
  min: number;
  max: number;
}
function shiftWords(s: Shifts): string | null {
  // Some earlier and some later: there is no one way to say how far.
  if (s.min < 0 && s.max > 0) return null;
  const [near, far] = s.max > 0 ? [s.min, s.max] : [-s.max, -s.min];
  // "A day or two" needs no direction when it is later (the board's words); a count of days says which way.
  if (far <= 2 && near === 1) return `${far === 1 ? 'a day' : 'a day or two'}${s.max > 0 ? '' : ' earlier'}`;
  return `${near === far ? `${far} days` : `up to ${far} days`} ${s.max > 0 ? 'later' : 'earlier'}`;
}

/** "19 topics move a day or two", "16 later topics move a day or two", "12 topics change days", "1 topic moves a day". */
export function movesLine(s: Shifts, later = false): string {
  const far = shiftWords(s);
  const who = `${s.count} ${later ? 'later ' : ''}${s.count === 1 ? 'topic' : 'topics'}`;
  return far ? `${who} ${s.count === 1 ? 'moves' : 'move'} ${far}` : `${who} ${s.count === 1 ? 'changes its day' : 'change days'}`;
}

/** "12 more after Sat 9 Jan": the moves an answer does not list. */
export const moreLine = (left: number, lastListed: string, today: string, sameDay = false): string => `${left} more ${sameDay ? 'from' : 'after'} ${dayFar(lastListed, today)}`;

/** What the doctor asked to read first, against what is kept. */
export type FirstTold = { change: 'none' } | { change: 'cleared' } | { change: 'chosen'; label: string };

/** Everything a sentence of the preview is built from. */
export interface Told {
  step: WeeksPreviewStep;
  /** What came of the proposal. */
  kind: 'changed' | 'same' | 'needsSubscription';
  /** A change of days off that all lie after the last unread topic: nothing moves, and Apply keeps them (D-75). */
  free: boolean;
  noun: Noun;
  /** "Those days", in date order; the minutes each holds with the change, and the unread topics laid on each. */
  those: readonly string[];
  minutes: readonly number[];
  /** The minutes each is laid at: below `minutes` for a day cut while free reading holds. */
  laidAt: readonly number[];
  laid: readonly number[];
  /** The days whose minutes the proposal changes (when `free`: the days that are already free). */
  changedDays: readonly string[];
  dailyMinutes: number;
  finish: Finish;
  shifts: Shifts | null;
  first: FirstTold;
  /** For `needsSubscription`: the minutes asked, and what free reading allows. */
  over: { minutes: number; limit: number; freeMinutesPerDay: number; daysSet: boolean } | null;
}

const STAYS = 'Your plan stays as it is.';

/** "Free reading is 15 min a day, so 30 min on those 2 days needs a subscription. Your plan stays at 15 min a day." */
function needsLine(t: Told): string {
  const o = t.over!;
  const on = t.those.length ? ` on ${thoseWord(t.those.length, t.noun)}` : '';
  // The board's lead holds only while free reading is the limit (a doctor may always set a day up to their daily time).
  const lead = o.freeMinutesPerDay > 0 && o.freeMinutesPerDay === o.limit ? `Free reading is ${o.freeMinutesPerDay} min a day, so ${o.minutes} min${on} needs` : `${o.minutes} min${on} needs`;
  // "Stays at 30 min a day" only for a plan with no set day in it.
  return `${lead} a subscription. ${o.daysSet ? STAYS : `Your plan stays at ${t.dailyMinutes} min a day.`}`;
}

/**
 * With nothing left to read there is nothing to move, whatever the change: "You have read all 48, so nothing is
 * left to move. Apply keeps those days off." The second sentence is the preview's (`final`): only it has Apply.
 */
function nothingLine(t: Told): string {
  const f = t.finish;
  const lead = f.total ? `You have read ${what(f.total)}, so nothing is left to move.` : 'Your path has no topics yet, so there is nothing to move.';
  if (t.step !== 'final') return lead;
  return `${lead} Apply keeps ${t.free ? `${t.changedDays.length === 1 ? `that ${t.noun}` : `those ${t.noun}s`} off` : 'the change'}.`;
}

/**
 * Days off after the path's end (D-75): "You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already
 * free. Apply keeps them off if your path runs longer."
 */
function freeLine(t: Told): string {
  const f = t.finish;
  if (!f.before) return nothingLine(t);
  const one = t.changedDays.length === 1;
  const runs = runsOfDates(t.changedDays);
  const named = runs.length > DAYS_NAMED ? thoseWord(t.changedDays.length, t.noun) : listed(runs.map(runWord));
  const lead = `You finish ${what(f.total)} by ${dayFar(f.before, f.today)}, so ${named} ${one ? 'is' : 'are'} already free.`;
  return t.step === 'final' ? `${lead} Apply keeps ${one ? 'it' : 'them'} off if your path runs longer.` : lead;
}

/** "Those 3 days are off already.", "30 min is your usual day." */
function sameLine(t: Told): string {
  const m = t.minutes[0];
  const one = t.step === 'minutes' && m !== undefined && t.minutes.every((x) => x === m);
  if (!one) return `Your weeks are like that already. ${STAYS}`;
  if (m === t.dailyMinutes) return `${m} min is your usual day. ${STAYS}`;
  // A day set longer than free reading allows is laid shorter for now, and Rx says so (Me's own words, D-67).
  const now = t.laidAt[0];
  const cut = now !== undefined && now < m && t.laidAt.every((x) => x === now) ? `, ${now} min for now` : '';
  return `${capital(thoseWord(t.those.length, t.noun))} ${t.those.length === 1 ? 'is' : 'are'} ${m === 0 ? 'off' : `at ${m} min`} already${cut}. ${STAYS}`;
}

/** Whether the days hold the same number of topics each, and how many in all. */
const laidOf = (t: Told): { each: number | null; sum: number } => ({ each: t.laid.every((n) => n === t.laid[0]) ? (t.laid[0] ?? 0) : null, sum: t.laid.reduce((a, b) => a + b, 0) });

/** Question 2: "One topic on each of those 3 days." */
function holdsAsked(t: Told): string {
  const k = t.those.length;
  const { each, sum } = laidOf(t);
  if (t.minutes.every((m) => m === 0)) return `No reading on ${thoseWord(k, t.noun)}.`;
  if (sum === 0) return `No new topic starts on ${thoseWord(k, t.noun)}.`;
  if (each !== null) return `${capital(topics(each))} on ${k === 1 ? `that ${t.noun}` : `each of those ${k} ${t.noun}s`}.`;
  return `${capital(topics(sum))} over ${thoseWord(k, t.noun)}.`;
}

/** The preview: "On those 3 nights you read one topic each." */
function holdsFinal(t: Told): string {
  const k = t.those.length;
  const { each, sum } = laidOf(t);
  if (t.minutes.every((m) => m === 0)) return `You don’t read on ${thoseWord(k, t.noun)}.`;
  if (sum === 0) return `No new topic starts on ${thoseWord(k, t.noun)}.`;
  if (each !== null) return `On ${thoseWord(k, t.noun)} you read ${topics(each)}${k > 1 ? ' each' : ''}.`;
  return `On ${thoseWord(k, t.noun)} you read ${topics(sum)}.`;
}

/** Question 3's second sentence: "Your 3 short days stay as they are." */
function daysStay(t: Told): string {
  const k = t.those.length;
  if (!k) return '';
  const kind = kindOf(t.minutes, t.dailyMinutes);
  // Days at the daily time are ordinary days: there is nothing of them to keep.
  if (kind === 'usual') return '';
  const name = kind === 'off' ? (k === 1 ? `${t.noun} off` : `${k} ${t.noun}s off`) : `${k === 1 ? '' : `${k} `}${kind === 'mixed' ? 'changed' : kind} ${t.noun}${k === 1 ? '' : 's'}`;
  return ` Your ${name} ${k === 1 ? 'stays as it is' : 'stay as they are'}.`;
}

const tomorrow = (t: Told): string => dayWord(addDays(t.finish.today, 1));

/**
 * Rx's sentence for a preview, in the voice of the question that asks (`step`):
 *
 * - `days`: "Tue 15, Wed 16 and Thu 17 Dec. Next, how long on those days." (null with no day picked);
 * - `minutes`: "One topic on each of those 3 days. You'd finish all 48 by Sat 26 Dec, the day before your first mock.";
 * - `first`: "No change to the order. Your 3 short days stay as they are.";
 * - `final`: "On those 3 nights you read one topic each. The rest move a day or two, and you still finish before
 *   your first mock."
 */
export function lineOf(t: Told): string | null {
  const k = t.those.length;
  if (t.step === 'days') return k ? `${daysLabel(t.those)}. Next, how long on ${k === 1 ? `that ${t.noun}` : `those ${t.noun}s`}.` : null;
  if (t.kind === 'needsSubscription') return needsLine(t);
  if (t.step === 'first') {
    if (t.first.change === 'cleared') return 'Nothing is read first any more. Your path goes back to its own order.';
    const stay = t.kind === 'same' ? '' : daysStay(t);
    return t.first.change === 'chosen' ? `You’d read ${t.first.label} first, from ${tomorrow(t)}.${stay}` : `No change to the order.${stay}`;
  }
  if (t.kind === 'same') return sameLine(t);
  if (t.free) return freeLine(t);
  const finish = t.finish.after;
  if (!finish) return nothingLine(t);
  if (t.step === 'minutes') return `${k ? `${holdsAsked(t)} ` : ''}${finishSentence(t.finish, finish)}`;
  const said = [...(k ? [holdsFinal(t)] : []), ...(t.first.change === 'chosen' ? [`You read ${t.first.label} first, from ${tomorrow(t)}.`] : t.first.change === 'cleared' ? ['Nothing is read first any more.'] : [])];
  const far = t.shifts ? shiftWords(t.shifts) : null;
  // "The rest" only after a sentence about the days, and only when they all move one way.
  const moves = !t.shifts ? 'No topic moves' : k && far && t.shifts.count > 1 ? `The rest move ${far}` : capital(movesLine(t.shifts));
  return `${said.length ? `${said.join(' ')} ` : ''}${moves}, and ${fitClause(t.finish, finish)}.`;
}

/** The choice when days off would end the path after its bar: where the proposal ends, and where 15 min would. */
export function choiceLines(f: Finish, off: string, alternative: string, days: number, noun: Noun): { lead: string; line: string } {
  const those = days === 1 ? `that ${noun}` : `those ${noun}s`;
  const exam = examWord(f.exam.name);
  const crossedMock = f.firstMock !== null && off <= f.exam.date;
  const bar = crossedMock ? `your first mock on ${dayFar(f.firstMock!, f.today)}` : `your ${exam} on ${dayFar(f.exam.date, f.today)}`;
  const barDay = crossedMock ? f.firstMock! : f.exam.date;
  const short = crossedMock ? 'your first mock' : `your ${exam}`;
  const then = alternative > barDay ? `still after ${short}` : alternative === barDay ? `the day of ${short}` : `${ahead(daysBetween(alternative, barDay))} before ${short}`;
  return {
    lead: `Then you’d finish on ${dayFar(off, f.today)}, ${span(daysBetween(barDay, off))} after ${bar}.`,
    line: `With 15 min on ${those} you’d finish on ${dayFar(alternative, f.today)}, ${then}. Which should I show you?`,
  };
}
