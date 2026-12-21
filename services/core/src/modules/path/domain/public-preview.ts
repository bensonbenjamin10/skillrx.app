import { addDays, DAILY_MINUTES, formatDayMonth, formatMonthYear, NOT_GIVEN, SegmentId, weekday, type DailyMinutes, type ExamCalendar, type PathPreview, type PublicPathPreview, type PublicPreviewParams, type UpdatePathProfileBody } from '@skillrx/contracts';
import type { CatalogueView } from './profile';

/**
 * The plan a visitor shapes on the public website (docs/domains/path.md, "The public preview"): the choice read from
 * the route's five places, and every sentence of the plan card. Pure. The numbers come from the same preview and the
 * same planner a doctor's own plan uses; nothing here is an estimate of its own.
 */

/** The site's first plan: a first-year resident on the pilot subject (the approved board's example). */
export const DEFAULT_CHOICE: PublicPreviewParams = { segment: 'resident', specialtyId: NOT_GIVEN, residencyYear: NOT_GIVEN, examId: NOT_GIVEN, minutes: NOT_GIVEN };

/** The board's example reads 15 minutes a night. Onboarding suggests 30 to a doctor who has signed up; both stand. */
export const PUBLIC_DEFAULT_MINUTES: DailyMinutes = 15;

type Choice = { ok: true; body: UpdatePathProfileBody } | { ok: false; message: string };

const given = (v: string): boolean => v !== NOT_GIVEN;

/**
 * The five places as the save onboarding would make of them (`complete`), so the same rules refuse the same
 * choices. A place not given takes the stage's default: onboarding's own for the specialty and the exam, year 1 for
 * a stage with a year, 15 minutes.
 */
export function choiceOf(p: PublicPreviewParams, cat: CatalogueView, date?: string): Choice {
  const segment = SegmentId.safeParse(p.segment);
  const stage = segment.success ? cat.segment(segment.data) : null;
  if (!segment.success || !stage) return { ok: false, message: `Unknown stage "${p.segment}".` };
  if (given(p.residencyYear) && !/^[123]$/.test(p.residencyYear)) return { ok: false, message: 'A year of residency is 1, 2 or 3.' };
  const minutes = given(p.minutes) ? DAILY_MINUTES.find((m) => String(m) === p.minutes) : PUBLIC_DEFAULT_MINUTES;
  if (!minutes) return { ok: false, message: `The daily time is one of ${DAILY_MINUTES.join(', ')} minutes.` };
  const year = given(p.residencyYear) ? Number(p.residencyYear) : stage.hasResidencyYear ? 1 : null;
  return {
    ok: true,
    body: {
      segment: segment.data,
      ...(given(p.specialtyId) ? { specialtyId: p.specialtyId } : {}),
      ...(year === null ? {} : { residencyYear: year }),
      ...(given(p.examId) ? { examId: p.examId } : {}),
      ...(date ? { targetDate: date } : {}),
      dailyMinutes: minutes,
      complete: true,
    },
  };
}

export interface PlanWords {
  today: string;
  stage: { title: string };
  /** The subject the plan learns, as a sentence says it: "Medicine". */
  subject: string;
  residencyYear: number | null;
  /** `changed`: she set the date herself (`?date=`), so it is no usual month. */
  exam: { name: string; kind: 'months' | 'rolling'; announced: boolean; changed?: boolean };
  targetDate: string;
  dailyMinutes: number;
  preview: PathPreview;
  /** The unread topics as the planner laid them for a doctor who starts today, in order. */
  queue: ReadonlyArray<{ title: string; minutes: number; day: number }>;
}

const ORDINALS = ['', '1st', '2nd', '3rd'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIMES = ['Once', 'Once', 'Twice', 'Three times', 'Four times', 'Five times', 'Six times', 'Seven times', 'Eight times', 'Nine times', 'Ten times'];
const UP_NEXT = 3;

const count = (n: number, unit: string): string => `${n} ${unit}${n === 1 ? '' : 's'}`;

/** "17 months"; under two months, weeks; under two weeks, days (the goal step's own rule). */
export const spanOf = (p: Pick<PathPreview, 'monthsLeft' | 'daysLeft'>): string =>
  p.monthsLeft >= 2 ? `${p.monthsLeft} months` : p.daysLeft >= 14 ? count(Math.round(p.daysLeft / 7), 'week') : count(p.daysLeft, 'day');

/** An exam in a sentence: a name that is a description reads "your exit exam"; a proper name stands as it is. */
export function examPhrase(name: string): string {
  if (!/exam$/i.test(name)) return name;
  return `your ${/^[A-Z]{2}/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1)}`;
}

/** "to your exit exam, usually May 2028". A rolling exam has no usual month, and an announced date is said as a date. */
export function toExamLine(exam: PlanWords['exam'], targetDate: string): string {
  const to = `to ${examPhrase(exam.name)}`;
  if (exam.changed) return `${to}, ${formatMonthYear(targetDate)} (you changed it)`;
  if (exam.announced) return `${to} on ${formatDayMonth(targetDate, true)}`;
  return exam.kind === 'rolling' ? `${to}, if you sit it in ${formatMonthYear(targetDate)}` : `${to}, usually ${formatMonthYear(targetDate)}`;
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** An exam's month in the opening's words (OP2): "usually held in May", "usually held in June or December". */
export function examWhen(calendar: ExamCalendar, announcedDate: string | null): string {
  if (announcedDate) return `announced for ${formatMonthYear(announcedDate)}`;
  if (calendar.kind === 'rolling') return 'booked any time';
  const m = calendar.months.map((n) => MONTH_NAMES[n - 1]!);
  return `usually held in ${m.length > 1 ? `${m.slice(0, -1).join(', ')} or ${m.at(-1)}` : m[0]}`;
}

/** "Mon" for the six days after today, the date from a week on, "Tonight" for a topic that still fits today. */
export const dayLabel = (today: string, day: number): string => (day <= 0 ? 'Tonight' : day < 7 ? DAYS[weekday(addDays(today, day))]! : formatDayMonth(addDays(today, day)));

/** "5 Medicine notes are live now. Your plan uses the full course." */
export function liveLine(subject: string, live: number, provisional: boolean): string {
  const course = 'Your plan uses the full course.';
  if (live === 0) return `${subject} notes are being written. ${course}`;
  const now = `${live} ${subject} ${live === 1 ? 'note is' : 'notes are'} live now.`;
  return provisional ? `${now} ${course}` : now;
}

type Words = Pick<PublicPathPreview, 'summary' | 'headline' | 'toExam' | 'facts' | 'tonight' | 'upNext' | 'live'>;

export function wordsOf(w: PlanWords): Words {
  const { preview: p, queue } = w;
  const first = queue[0] ?? null;
  return {
    summary: [w.stage.title, w.subject, w.residencyYear ? `${ORDINALS[w.residencyYear]} year` : null, `${w.dailyMinutes} min`].filter(Boolean).join(' · '),
    headline: spanOf(p),
    toExam: toExamLine(w.exam, w.targetDate),
    facts: [
      // With no round that fits, one pass ends after the exam: the app's own words for it.
      { label: `${TIMES[p.rounds] ?? `${p.rounds} times`} through ${w.subject}`, value: p.rounds === 0 ? 'Not before the exam' : `by ${formatMonthYear(p.pathDoneBy)}` },
      { label: 'First mock', value: `${DAYS[weekday(p.firstMock)]} ${formatDayMonth(p.firstMock)}` },
    ],
    tonight: first ? { title: first.title, minutes: first.minutes } : null,
    upNext: queue.slice(1, 1 + UP_NEXT).map((t) => ({ title: t.title, date: addDays(w.today, Math.max(0, t.day)), day: dayLabel(w.today, t.day) })),
    live: { count: queue.length, line: liveLine(w.subject, queue.length, p.provisional) },
  };
}
