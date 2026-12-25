import { formatDayMonth, formatMonthYear, type GoalSnapshot, type NotificationSettings, type PathPlan, type PublicPreviewOptions, type Today } from '@skillrx/contracts';
import { timeLabel } from '../../first-win/reminder';
import { matches, type Group } from '../../pickers/shelves';

/**
 * Me's words and order (ADR-0042 point 6). Every number, date and the sentence on the finish are the server's; this
 * only says where they stand on the page.
 */

const YEARS = ['First', 'Second', 'Third'] as const;

/** "First-year resident, MD General Medicine", "PG aspirant". */
export function roleLine(o: PublicPreviewOptions, g: Pick<GoalSnapshot, 'segment' | 'residencyYear' | 'specialtyId'>): string | null {
  const stage = o.segments.find((s) => s.id === g.segment);
  if (!stage) return null;
  const year = g.residencyYear ? YEARS[g.residencyYear - 1] : undefined;
  const who = stage.id === 'resident' && year ? `${year}-year resident` : stage.title;
  const s = stage.hasSpecialty ? o.specialties.find((x) => x.id === g.specialtyId) : undefined;
  if (!s) return who;
  return `${who}, ${stage.id === 'resident' ? `${s.degree} ${s.name}` : s.name}`;
}

/** "PN" for Dr Priya Nair: the first letters of the first two names, without a title. */
export function initials(name: string | null): string {
  const words = (name ?? '').trim().split(/\s+/).filter((w) => w && !/^(dr|prof|mr|mrs|ms)\.?$/i.test(w));
  return words.slice(0, 2).map((w) => [...w][0]!.toLocaleUpperCase()).join('');
}

export interface Track {
  title: string;
  /** The finish falls after the exam: amber. */
  late: boolean;
  line: string;
  /** How far along the road from today to the exam the last note is read, 0 to 1; null with nothing to place. */
  at: number | null;
  ends: ReadonlyArray<{ label: string; value: string }>;
}

const DAY = 86_400_000;
const daysTo = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
const days = (n: number): string => `${n} ${n === 1 ? 'day' : 'days'}`;

/** Where the plan stands: on track, behind, or not started because its notes are still on the way. */
export function trackOf(p: PathPlan): Track {
  const ends = [
    { label: 'Read', value: p.topicsTotal ? `${p.topicsRead} of ${p.topicsTotal}` : 'Opens soon' },
    { label: p.exam.name, value: formatMonthYear(p.exam.date) },
    { label: 'Left', value: p.exam.daysLeft ? days(p.exam.daysLeft) : 'Today' },
  ];
  // A date she set herself is never moved for her: once it has gone by, only she can say what is next.
  if (p.exam.date < p.date) return { title: 'Exam date passed', late: true, line: `Your ${p.exam.name} was on ${formatDayMonth(p.exam.date)}. Choose what comes next and Rx re-plans your path. Your reading and cards stay.`, at: 1, ends: [ends[0]!, ends[1]!] };
  if (p.status === 'noTopics') return { title: 'Starting soon', late: false, line: 'Your notes are on the way. Your plan starts the day they open.', at: null, ends };
  if (!p.finishBy) return { title: 'All read', late: false, line: 'You have read every note on your path. Your cards keep it fresh.', at: 1, ends };
  const late = p.finishBy > p.exam.date;
  const road = daysTo(p.date, p.exam.date);
  const at = late || road <= 0 ? 1 : Math.min(1, Math.max(0.06, daysTo(p.date, p.finishBy) / road));
  // The server says how many notes behind, in its line; amber is kept for a finish that misses the exam.
  const title = late ? 'Behind' : p.onPace === false ? 'A little behind' : 'On track';
  return { title, late, line: p.line ?? '', at, ends };
}

export interface WeekTile {
  date: string;
  /** "Mon" */
  day: string;
  /** Read or answered something. */
  done: boolean;
  /** Notes finished that day, on this plan. */
  read: number;
  off: boolean;
  today: boolean;
}

const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export function weekTiles(today: Pick<Today, 'date' | 'week'>, plan: Pick<PathPlan, 'weeks'> | null): WeekTile[] {
  const read = new Map<string, number>();
  for (const n of plan?.weeks.flatMap((w) => w.notes) ?? []) if (n.readOn) read.set(n.readOn, (read.get(n.readOn) ?? 0) + 1);
  return today.week.days.map((d, i) => {
    const n = read.get(d.date) ?? 0;
    return { date: d.date, day: NAMES[i]!.slice(0, 3), done: d.active || n > 0, read: n, off: !!d.off, today: d.date === today.date };
  });
}

/** The seven pages in one sentence, for a screen reader. */
export function weekSaid(tiles: readonly WeekTile[]): string {
  const total = tiles.reduce((s, t) => s + t.read, 0);
  const on = tiles.flatMap((t, i) => (t.done ? [NAMES[i]!] : []));
  if (!on.length) return 'Nothing read yet this week.';
  const list = on.length === 1 ? on[0]! : `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]!}`;
  return `${total ? `${total} ${total === 1 ? 'note' : 'notes'} read this week. ` : ''}You studied on ${list}.`;
}

export interface Part {
  title: string;
  read: number;
  total: number;
}
export type PartOrder = 'furthest' | 'name' | 'least';
export const PART_ORDERS: ReadonlyArray<{ id: PartOrder; label: string }> = [
  { id: 'furthest', label: 'Furthest first' },
  { id: 'name', label: 'A to Z' },
  { id: 'least', label: 'Least read' },
];

/** Chapters in no part of the book are read too. */
export const partsOf = (p: PathPlan): Part[] => p.parts.map((x) => ({ ...x, title: x.title ?? (p.parts.length > 1 ? 'Other chapters' : 'All chapters') }));

const share = (p: Part): number => p.read / p.total;
export function orderParts(parts: readonly Part[], order: PartOrder): Part[] {
  // Equal shares keep the book's order.
  if (order === 'name') return [...parts].sort((a, b) => a.title.localeCompare(b.title));
  return [...parts].sort((a, b) => (order === 'least' ? share(a) - share(b) : share(b) - share(a)));
}

/** The full list for a search and an order: started and not started apart, when the furthest come first. */
export function partGroups(parts: readonly Part[], query: string, order: PartOrder): Group<Part>[] {
  const found = orderParts(parts.filter((p) => matches(query, p.title)), order);
  if (order !== 'furthest') return found.length ? [{ title: '', items: found }] : [];
  return [
    { title: 'Started', items: found.filter((p) => p.read > 0) },
    { title: 'Not started', items: found.filter((p) => p.read === 0) },
  ].filter((g) => g.items.length > 0);
}

/** "9 pm daily", "Paused", "Off". */
export function noticesValue(n: NotificationSettings | null, now: Date): string | null {
  if (!n) return null;
  if (n.pausedUntil && new Date(n.pausedUntil) > now) return 'Paused';
  return n.reminder ? `${timeLabel(n.reminder.time)} daily` : 'Reminder off';
}

/** "3 changes", "No changes": the runs of set days still ahead, and what she asked to read first. */
export function weeksValue(p: PathPlan | null): string | null {
  if (!p) return null;
  const n = (p.yourWeeks?.rows.length ?? 0) + (p.yourWeeks?.first ? 1 : 0);
  return n ? `${n} ${n === 1 ? 'change' : 'changes'}` : 'No changes';
}
