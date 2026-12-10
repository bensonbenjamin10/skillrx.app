import { addDays, daysBetween, type DailyMinutes, type OnboardingStep, type SegmentId, type UpdatePathProfileBody } from '@skillrx/contracts';

/** A doctor's saved answers, as the path context holds them. */
export interface ProfileState {
  segment: SegmentId | null;
  residencyYear: number | null;
  specialtyId: string | null;
  examId: string | null;
  targetDate: string | null;
  targetDateSetBy: 'calendar' | 'doctor' | null;
  dailyMinutes: DailyMinutes | null;
  completedAt: Date | null;
}

export const EMPTY_PROFILE: ProfileState = {
  segment: null, residencyYear: null, specialtyId: null, examId: null,
  targetDate: null, targetDateSetBy: null, dailyMinutes: null, completedAt: null,
};

/** What the path context needs to know of the curriculum catalogue, handed in by the service. */
export interface CatalogueView {
  segment(id: SegmentId): { title: string; hasSpecialty: boolean; hasResidencyYear: boolean; examIds: readonly string[] };
  specialtyExists(id: string): boolean;
  examName(id: string): string | null;
  usualDate(examId: string, today: string, residencyYear: number | null): string;
  defaultSpecialtyId: string;
}

export type UpdateResult = { ok: true; state: ProfileState } | { ok: false; message: string };

/** Rx suggests 30 minutes (board "Goal"); the doctor confirms or changes it before starting. */
export const SUGGESTED_MINUTES: DailyMinutes = 30;
/** A target further out than this is a typo, not a plan. */
const MAX_YEARS_AHEAD = 6;

const fail = (message: string): UpdateResult => ({ ok: false, message });

/**
 * Applies one save to a profile. Pure: the service runs it under the profile's row lock. A save may be partial; the
 * result must still be coherent: a stage's exam, specialty and year always fit that stage, and a usual date follows
 * its exam and the resident's year unless the doctor set the date themselves.
 */
export function applyUpdate(current: ProfileState | null, body: UpdatePathProfileBody, cat: CatalogueView, today: string, now: Date): UpdateResult {
  const s: ProfileState = { ...(current ?? EMPTY_PROFILE) };
  let recalc = false;

  if (body.segment !== undefined && body.segment !== s.segment) {
    s.segment = body.segment;
    const seg = cat.segment(body.segment);
    if (!seg.hasResidencyYear) s.residencyYear = null;
    if (!seg.hasSpecialty) s.specialtyId = null;
    else s.specialtyId ??= cat.defaultSpecialtyId;
    if (!s.examId || !seg.examIds.includes(s.examId)) {
      s.examId = seg.examIds[0]!;
      s.targetDateSetBy = null;
    }
    s.dailyMinutes ??= SUGGESTED_MINUTES;
    recalc = true;
  }
  if (!s.segment) return fail('Choose where you stand first.');
  const seg = cat.segment(s.segment);

  if (body.residencyYear !== undefined && body.residencyYear !== s.residencyYear) {
    if (body.residencyYear !== null && !seg.hasResidencyYear) return fail(`A year of residency applies only to residents, not to ${seg.title}.`);
    s.residencyYear = body.residencyYear;
    recalc = true;
  }
  if (body.specialtyId !== undefined) {
    if (body.specialtyId === null ? seg.hasSpecialty : !seg.hasSpecialty)
      return fail(seg.hasSpecialty ? 'Choose your specialty.' : `A specialty doesn't apply to ${seg.title}.`);
    if (body.specialtyId !== null && !cat.specialtyExists(body.specialtyId)) return fail(`Unknown specialty "${body.specialtyId}".`);
    s.specialtyId = body.specialtyId;
  }
  if (body.examId !== undefined && body.examId !== s.examId) {
    const name = cat.examName(body.examId);
    if (!name) return fail(`Unknown exam "${body.examId}".`);
    if (!seg.examIds.includes(body.examId)) return fail(`${name} is not an exam for ${seg.title}.`);
    s.examId = body.examId;
    s.targetDateSetBy = null;
    recalc = true;
  }
  if (body.targetDate !== undefined) {
    const ahead = daysBetween(today, body.targetDate);
    if (ahead <= 0) return fail('The exam date must be in the future.');
    if (body.targetDate > addDays(today, MAX_YEARS_AHEAD * 366)) return fail(`The exam date must be within ${MAX_YEARS_AHEAD} years.`);
    s.targetDate = body.targetDate;
    s.targetDateSetBy = 'doctor';
  } else if (s.examId && (recalc || !s.targetDate) && s.targetDateSetBy !== 'doctor') {
    s.targetDate = cat.usualDate(s.examId, today, s.residencyYear);
    s.targetDateSetBy = 'calendar';
  }
  if (body.dailyMinutes !== undefined) s.dailyMinutes = body.dailyMinutes;

  if (seg.hasResidencyYear && s.residencyYear === null) return fail('Choose your year of residency.');
  if (body.complete) {
    const missing = !s.examId || !s.targetDate || !s.dailyMinutes || (seg.hasSpecialty && !s.specialtyId);
    if (missing) return fail('Finish your goal and daily time first.');
    s.completedAt ??= now;
  }
  return { ok: true, state: s };
}

/** Where the doctor resumes: no stage yet → stage; finished → done; otherwise the goal step. */
export const stepOf = (s: ProfileState | null): OnboardingStep => (!s?.segment ? 'stage' : s.completedAt ? 'done' : 'goal');
