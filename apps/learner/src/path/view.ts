import { formatDayMonth, formatMonthYear, type PathNote, type PathPlan, type PathWeek } from '@skillrx/contracts';
import { statusLine } from '../library/view';

/**
 * The Path's words (boards Path*), in one place so the rail, a screen reader and the tests say the same thing. Every
 * number and date is the server's; nothing here counts, schedules or decides.
 */

const topics = (n: number): string => `${n} ${n === 1 ? 'topic' : 'topics'}`;

/** "Exit exam, May 2027 · 154 days to go"; on the day "today"; once the date has passed "was on 5 Dec" (never "today"). */
export function headerLine(p: PathPlan): string {
  const left = p.exam.date < p.date ? `was on ${formatDayMonth(p.exam.date)}` : p.exam.daysLeft === 0 ? 'today' : `${p.exam.daysLeft} ${p.exam.daysLeft === 1 ? 'day' : 'days'} to go`;
  return `${p.exam.name}, ${formatMonthYear(p.exam.date)} · ${left}`;
}

/** The big count and its words: "2 of 5" "topics read". */
export const countOf = (p: PathPlan): { count: string; words: string } => ({ count: `${p.topicsRead} of ${p.topicsTotal}`, words: `${p.topicsTotal === 1 ? 'topic' : 'topics'} read` });

/**
 * The pace, in Today's words: on pace in teal, catching up said quietly (amber is for misses only). Null on day one,
 * and once everything is read (there is nothing left to pace).
 */
export const paceChip = (p: PathPlan): { label: string; quiet: boolean } | null =>
  p.onPace === null || p.status === 'pathDone' ? null : p.onPace ? { label: 'On pace', quiet: false } : { label: 'Catching up', quiet: true };

/** "1–7 Dec", or "29 Dec – 4 Jan" across a month's end. */
export function dateRange(from: string, to: string): string {
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8))}–${formatDayMonth(to)}`;
  return `${formatDayMonth(from)} – ${formatDayMonth(to)}`;
}

/** "Fever of unknown origin, Community-acquired pneumonia", at most three by name, the rest counted. */
export function titlesOf(notes: readonly PathNote[]): string {
  const named = notes.slice(0, 3).map((n) => n.title).join(', ');
  return notes.length > 3 ? `${named} and ${notes.length - 3} more` : named;
}

export const weekTitle = (w: PathWeek): string => `Week ${w.week} · ${dateRange(w.from, w.to)}`;

/**
 * The line under a week's name. A past week is what was read in it ("2 read · …", or "Nothing read"); this week counts
 * what it holds ("0 of 2 read"); a week ahead says what is coming ("1 topic · Diabetic ketoacidosis").
 */
export function weekLine(w: PathWeek): string {
  if (w.when === 'past') return w.read ? `${w.read} read · ${titlesOf(w.notes)}` : 'Nothing read';
  if (w.when === 'here') return `${w.read} of ${w.total} read`;
  return `${topics(w.total)} · ${titlesOf(w.notes)}`;
}

/** What a screen reader hears for a week's heading. */
export const weekLabel = (w: PathWeek): string => `${weekTitle(w).replace(' · ', ', ')}${w.when === 'here' ? ', you are here' : ''}. ${weekLine(w).replace(/ · /g, ': ')}.`;

/**
 * This week's unread topics from earlier weeks, counted and not listed: "+3 more from earlier weeks, in the Library".
 * The line is a door to the Library, where every one of them is, so the count is never a dead end.
 */
export const leftoverLine = (n: number): { count: string; door: string } => ({ count: `+${n} more from earlier weeks, in `, door: 'the\u00A0Library' });
/** The button's name is the words on it (a doctor using voice control says what they see); its role says it opens. */
export const leftoverLabel = (n: number): string => `+${n} more from earlier weeks, in the Library`;

/** What a screen reader hears for a note's row: the title and where the doctor stands. */
export function noteLabel(n: PathNote): string {
  const s = statusLine(n, false);
  return `${n.title}. ${s.lead ? `${s.lead}, ` : ''}${s.rest.replace(/ · /g, ', ')}.`;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "First mock · Sat 3 Jan". */
export const mockTitle = (iso: string): string => `First mock · ${DAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()]} ${formatDayMonth(iso)}`;
export const MOCK_LINE = 'A milestone in your plan';

/** One step of the rail, top to bottom. */
export type Step =
  | { kind: 'before'; read: number }
  | { kind: 'earlier'; from: number; to: number; read: number; open: boolean }
  | { kind: 'week'; week: PathWeek }
  | { kind: 'mock'; date: string };

/** Past weeks always listed above this one; older ones fold into one step until the doctor opens them. */
export const PAST_SHOWN = 2;

/**
 * The rail's steps in order: topics read before this plan (if any), the past weeks (those older than the last
 * {@link PAST_SHOWN} fold into one step, which stays as their heading once `all` opens them; a single older week is
 * not worth a fold), this week, the weeks ahead, and the first mock where its date falls among them.
 */
export function stepsOf(p: PathPlan, all: boolean): Step[] {
  const past = p.weeks.filter((w) => w.when === 'past');
  const fold = past.length < PAST_SHOWN + 2 ? [] : past.slice(0, past.length - PAST_SHOWN);
  const steps: Step[] = [];
  if (p.before) steps.push({ kind: 'before', read: p.before });
  if (fold.length) steps.push({ kind: 'earlier', from: fold[0]!.week, to: fold[fold.length - 1]!.week, read: fold.reduce((n, w) => n + w.read, 0), open: all });
  let mock = p.firstMock;
  for (const w of p.weeks.slice(all ? 0 : fold.length)) {
    if (mock && mock < w.from) {
      steps.push({ kind: 'mock', date: mock });
      mock = null;
    }
    steps.push({ kind: 'week', week: w });
  }
  if (mock) steps.push({ kind: 'mock', date: mock });
  return steps;
}

/** A step's mark on the rail. A week behind with nothing read is a small grey dot, never the ring of a week to come. */
export type StepMark = 'read' | 'here' | 'open' | 'empty' | 'mock';
export function markOf(s: Step): StepMark {
  if (s.kind === 'mock') return 'mock';
  if (s.kind === 'before') return 'read';
  if (s.kind === 'earlier') return s.read ? 'read' : 'empty';
  if (s.week.when === 'here') return 'here';
  if (s.week.when === 'ahead') return 'open';
  return s.week.read ? 'read' : 'empty';
}

export const beforeLine = (read: number): string => `${topics(read)} read`;
export const earlierTitle = (s: { from: number; to: number }): string => `Weeks ${s.from}–${s.to}`;
export const earlierLine = (read: number): string => (read ? `${topics(read)} read` : 'Nothing read');

/** "1 of 2 read" beside a part's name. */
export const partCount = (p: PathPlan['parts'][number]): string => `${p.read} of ${p.total} read`;
/** The parts card is worth showing once the book's parts are named (chapters with none set are its last row). */
export const hasParts = (p: PathPlan): boolean => p.parts.some((x) => x.title !== null);
export const OTHER_CHAPTERS = 'Other chapters';

/** The Path's states that are not a plan (board "Path and Library, states"). */
export const NO_GOAL = { title: 'No path yet', body: 'Tell Rx your exam and daily time, and your path is laid out week by week.', action: 'Set my goal' } as const;
export const NO_TOPICS = {
  title: 'Your notes are on the way',
  body: 'Your path is laid out week by week as soon as the first notes for your subject are reviewed. The Library has what is open to you meanwhile.',
  action: 'Open the Library',
} as const;
export const doneCopy = (p: PathPlan) =>
  ({
    title: p.topicsTotal === 1 ? 'Your note is read' : `All ${p.topicsTotal} notes read`,
    body: 'New topics join your path as they are published. Recall keeps what you read fresh.',
    action: 'Open the Library',
  }) as const;
