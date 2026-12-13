import { formatDayMonth, formatMonthYear, indiaToday, type DailyMinutes, type GoalChange, type GoalSnapshot, type OnboardingOptions, type PathProfile, type SegmentId, type SwitchBody, type SwitchPreviewResponse } from '@skillrx/contracts';
import { minutesLabel } from '../onboarding/labels';

/**
 * The switch sheet's pure parts (spine step 14, R1-10): the change the doctor is making, as a patch on their saved
 * goal, and the words the sheet shows. The server fills and checks the goal; the app only says what the server said.
 */

/** A new stage starts the goal over (the server gives the stage's usual exam, specialty and date); the daily time stays. */
export function withStage(patch: SwitchBody, saved: PathProfile, segment: SegmentId, year: number | null, hasYear: boolean): SwitchBody {
  const residencyYear = hasYear ? year : null;
  const minutes = patch.dailyMinutes === undefined ? {} : { dailyMinutes: patch.dailyMinutes };
  if (segment === saved.segment && residencyYear === saved.residencyYear) return minutes;
  return { segment, residencyYear, ...minutes };
}

/** A new exam takes its usual date, unless the doctor then sets one. */
export function withExam(patch: SwitchBody, examId: string): SwitchBody {
  const { targetDate: _dropped, ...rest } = patch;
  return { ...rest, examId };
}

export const withSpecialty = (patch: SwitchBody, specialtyId: string): SwitchBody => ({ ...patch, specialtyId });
export const withDate = (patch: SwitchBody, targetDate: string): SwitchBody => ({ ...patch, targetDate });
export const withMinutes = (patch: SwitchBody, dailyMinutes: DailyMinutes): SwitchBody => ({ ...patch, dailyMinutes });

/** A resident switching in must give their year before there is anything to preview. */
export const needsYear = (o: OnboardingOptions, patch: SwitchBody): boolean =>
  !!patch.segment && !!o.segments.find((s) => s.id === patch.segment)?.hasResidencyYear && !patch.residencyYear;

const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0]!.toLowerCase() + s.slice(1) : s);

/** "MD General Medicine exit exam · May 2028" (board "Switch"), "NEET PG · Aug 2027". */
export function goalLine(o: OnboardingOptions, g: Pick<GoalSnapshot, 'segment' | 'specialtyId' | 'examId' | 'targetDate'>): string {
  const exam = o.exams.find((e) => e.id === g.examId)?.name ?? 'No exam yet';
  const s = o.specialties.find((x) => x.id === g.specialtyId);
  const spec = s && g.segment === 'resident' ? `${s.degree} ${s.name}` : s?.name;
  const what = spec ? `${spec} ${lowerFirst(exam)}` : exam;
  return g.targetDate ? `${what} · ${formatMonthYear(g.targetDate)}` : what;
}

/** The selected stage card's own line under its subtitle: "MD General Medicine · Year 1". */
export function stageDetail(o: OnboardingOptions, p: PathProfile): string | null {
  const s = o.specialties.find((x) => x.id === p.specialtyId);
  const spec = s ? (p.segment === 'resident' ? `${s.degree} ${s.name}` : s.name) : null;
  const year = p.residencyYear ? `Year ${p.residencyYear}` : null;
  return [spec, year].filter(Boolean).join(' · ') || null;
}

const weeks = (days: number) => Math.floor(days / 7);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The server's preview of the change being made, asked again after every change; only the newest answer counts. */
export type Preview = { state: 'none' } | { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: SwitchPreviewResponse };

/**
 * The goal the sheet shows: the saved one with no change made, the server's preview once it answers, and while it
 * works or after it refused, the last goal it accepted (else the saved one), so the goal rows stay and the doctor can
 * fix the field it refused.
 */
export function shownGoal(patch: SwitchBody, preview: Preview, lastGood: PathProfile | null, saved: PathProfile): PathProfile {
  if (!Object.keys(patch).length) return saved;
  if (preview.state === 'ready') return preview.data.profile;
  return lastGood ?? saved;
}

/** "Your 2 finished topics stay finished, and 1 more stays in your history" (only the new path's topics count on it). */
function keptLine(kept: number, elsewhere: number): string {
  const more = elsewhere ? `${kept ? `, and ${elsewhere} more` : `Your ${plural(elsewhere, 'finished topic')}`} ${elsewhere === 1 ? 'stays' : 'stay'} in your history` : '';
  const head = kept ? `Your ${plural(kept, 'finished topic')} ${kept === 1 ? 'stays' : 'stay'} finished` : '';
  return head || more ? `${head}${more}; your reading and cards always stay.` : 'Your reading and cards always stay.';
}

/** What the change does, line by line: weeks left, daily time, Today, whether the plan starts again, and what stays. */
export function changeLines(saved: PathProfile, p: SwitchPreviewResponse): string[] {
  const out: string[] = [];
  const now = p.profile.preview?.daysLeft;
  const was = saved.preview?.daysLeft;
  if (now !== undefined) out.push(`Weeks left: ${weeks(now)}${was !== undefined && weeks(was) !== weeks(now) ? ` (was ${weeks(was)})` : ''}`);
  const m = p.profile.dailyMinutes;
  if (m) out.push(`Daily time: ${minutesLabel(m)}${saved.dailyMinutes && saved.dailyMinutes !== m ? ` (was ${minutesLabel(saved.dailyMinutes)})` : ''}`);
  const t = p.today;
  const topic = t?.session?.topic ?? t?.next ?? null;
  if (t?.status === 'noTopics') out.push('Today: no notes are published for this goal yet.');
  else if (t?.status === 'pathDone') out.push('Today: every published topic is finished.');
  else if (t?.status === 'dayOff' || t?.status === 'doneToday')
    out.push(`Today: ${t.status === 'dayOff' ? 'a day off, as you planned' : 'all done'}.${topic ? ` Next: ${topic.title}, about ${topic.minutes} min` : ''}`);
  else if (topic) out.push(`Today: ${topic.title}, about ${topic.minutes} min`);
  out.push(p.restarts ? 'Your plan starts again from today.' : 'Same plan, same start: only the daily time changes.');
  out.push(keptLine(p.topicsKept, p.topicsElsewhere));
  return out;
}

export const NO_CHANGE = 'Pick a new stage or goal to see what changes. Your reading and cards stay.';

/** "Earlier: Resident, MD General Medicine exit exam · May 2028 · 30 min a day · 1 topic finished · changed 11 Dec". */
export function earlierLine(o: OnboardingOptions, c: GoalChange): string {
  const stage = o.segments.find((s) => s.id === c.from.segment)?.title ?? 'Earlier stage';
  const minutes = c.from.dailyMinutes && c.from.dailyMinutes !== c.to.dailyMinutes ? ` · ${c.from.dailyMinutes} min a day` : '';
  return `Earlier: ${stage}, ${goalLine(o, c.from)}${minutes} · ${plural(c.topicsFinished, 'topic')} finished · changed ${formatDayMonth(indiaToday(new Date(c.changedAt)))}`;
}
