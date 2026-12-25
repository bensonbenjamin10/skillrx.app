import { formatDayMonth, formatMonthYear, indiaToday, type DailyMinutes, type GoalChange, type GoalSnapshot, type PathProfile, type PublicPreviewOptions, type SwitchBody, type SwitchPreviewResponse } from '@skillrx/contracts';

/**
 * Change my goal's pure parts (spine step 14, R1-10, ADR-0042): the change the doctor is making, as a patch on their
 * saved goal, and the words the screen shows. The server fills and checks the goal; the app only says what it said.
 */

type Segment = PublicPreviewOptions['segments'][number];

/**
 * A new stage starts the goal over (the server gives the stage's usual exam and date); the daily time stays, and so does
 * a specialty she has already named, where the stage has one.
 */
export function withStage(patch: SwitchBody, saved: PathProfile, segment: Segment): SwitchBody {
  if (segment.id === (patch.segment ?? saved.segment)) return patch;
  const minutes = patch.dailyMinutes === undefined ? {} : { dailyMinutes: patch.dailyMinutes };
  if (segment.id === saved.segment) return minutes;
  const specialtyId = segment.hasSpecialty ? (patch.specialtyId ?? saved.specialtyId) : null;
  return { segment: segment.id, residencyYear: null, ...(specialtyId ? { specialtyId } : {}), ...minutes };
}

/** A new year of residency takes the exam's usual date for it. */
export function withYear(patch: SwitchBody, residencyYear: number): SwitchBody {
  const { targetDate: _dropped, ...rest } = patch;
  return { ...rest, residencyYear };
}

/** A new exam takes its usual date, unless the doctor then sets one. */
export function withExam(patch: SwitchBody, examId: string): SwitchBody {
  const { targetDate: _dropped, ...rest } = patch;
  return { ...rest, examId };
}

export const withSpecialty = (patch: SwitchBody, specialtyId: string): SwitchBody => ({ ...patch, specialtyId });
/** Null: back to the exam's usual date, which the server gives. */
export function withDate(patch: SwitchBody, targetDate: string | null): SwitchBody {
  const { targetDate: _dropped, ...rest } = patch;
  return targetDate ? { ...rest, targetDate } : rest;
}
export const withMinutes = (patch: SwitchBody, dailyMinutes: DailyMinutes): SwitchBody => ({ ...patch, dailyMinutes });

/** What only the doctor can say before there is anything to preview: never chosen for them. */
export function stillNeeds(segments: readonly Segment[], patch: SwitchBody): 'specialty' | 'year' | null {
  const s = patch.segment ? segments.find((x) => x.id === patch.segment) : undefined;
  if (!s) return null;
  if (s.hasSpecialty && !patch.specialtyId) return 'specialty';
  return s.hasResidencyYear && !patch.residencyYear ? 'year' : null;
}

export const NEEDS = {
  specialty: 'Choose your specialty to see what changes.',
  year: 'Choose your year of residency to see what changes.',
} as const;

const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0]!.toLowerCase() + s.slice(1) : s);

/** "MD General Medicine exit exam · May 2028", "NEET PG · Aug 2027". */
export function goalLine(o: PublicPreviewOptions, g: Pick<GoalSnapshot, 'segment' | 'specialtyId' | 'examId' | 'targetDate'>): string {
  const exam = o.exams.find((e) => e.id === g.examId)?.name ?? 'No exam yet';
  const s = o.specialties.find((x) => x.id === g.specialtyId);
  const spec = s && g.segment === 'resident' ? `${s.degree} ${s.name}` : s?.name;
  const what = spec ? `${spec} ${lowerFirst(exam)}` : exam;
  return g.targetDate ? `${what} · ${formatMonthYear(g.targetDate)}` : what;
}

const weeks = (days: number) => Math.floor(days / 7);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The server's preview of the change being made, asked again after every change; only the newest answer counts. */
export type Preview = { state: 'none' } | { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: SwitchPreviewResponse };

/**
 * The goal the screen shows: the saved one with no change made, the server's preview once it answers, and while it
 * works or after it refused, the last goal it accepted (else the saved one), so the choices stay and the doctor can
 * fix the one it refused.
 */
export function shownGoal(patch: SwitchBody, preview: Preview, lastGood: PathProfile | null, saved: PathProfile): PathProfile {
  if (!Object.keys(patch).length) return saved;
  if (preview.state === 'ready') return preview.data.profile;
  return lastGood ?? saved;
}

/** One line of the summary: what it was, only where it differs, and what it becomes. */
export interface Pair {
  label: string;
  was: string | null;
  now: string;
}

/** "Weeks left" and "Notes done by", old and new, from the server's two plans. */
export function changePairs(saved: PathProfile, finishBy: string | null, p: SwitchPreviewResponse): Pair[] {
  const pair = (label: string, was: string | null, now: string): Pair => ({ label, was: was === now ? null : was, now });
  const month = (iso: string | null | undefined) => (iso ? formatMonthYear(iso) : null);
  const out: Pair[] = [];
  if (p.profile.preview) out.push(pair('Weeks left', saved.preview ? String(weeks(saved.preview.daysLeft)) : null, String(weeks(p.profile.preview.daysLeft))));
  if (p.today?.status === 'noTopics') out.push(pair('Notes done by', month(finishBy), 'On the way'));
  else if (p.today?.finishBy) out.push(pair('Notes done by', month(finishBy), formatMonthYear(p.today.finishBy)));
  return out;
}

/** "Your 41 finished notes, cards and answers stay." (Those not on the new goal's path stay in her history.) */
export function keptLine(p: Pick<SwitchPreviewResponse, 'topicsKept' | 'topicsElsewhere'>): string {
  const n = p.topicsKept + p.topicsElsewhere;
  return n ? `Your ${plural(n, 'finished note')}, cards and answers stay.` : 'Your reading, cards and answers stay.';
}

/** "Earlier: Resident, MD General Medicine exit exam · May 2028 · 30 min a day · 1 note finished · changed 11 Dec". */
export function earlierLine(o: PublicPreviewOptions, c: GoalChange): string {
  const stage = o.segments.find((s) => s.id === c.from.segment)?.title ?? 'Earlier stage';
  const minutes = c.from.dailyMinutes && c.from.dailyMinutes !== c.to.dailyMinutes ? ` · ${c.from.dailyMinutes} min a day` : '';
  return `Earlier: ${stage}, ${goalLine(o, c.from)}${minutes} · ${plural(c.topicsFinished, 'note')} finished · changed ${formatDayMonth(indiaToday(new Date(c.changedAt)))}`;
}
