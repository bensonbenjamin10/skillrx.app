import { daysBetween, latestExamDate, MAX_EXAM_YEARS_AHEAD, type DailyMinutes, type OnboardingStep, type SegmentId, type UpdatePathProfileBody } from '@skillrx/contracts';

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
  /** When the current plan starts: the last switch (R1-10); null, when onboarding finished. */
  planStartedAt: Date | null;
}

export const EMPTY_PROFILE: ProfileState = {
  segment: null, residencyYear: null, specialtyId: null, examId: null,
  targetDate: null, targetDateSetBy: null, dailyMinutes: null, completedAt: null, planStartedAt: null,
};

/** What the path context needs to know of the curriculum catalogue, handed in by the service. */
export interface CatalogueView {
  /** null: a stage the catalogue no longer has. */
  segment(id: SegmentId): { title: string; hasSpecialty: boolean; hasResidencyYear: boolean; examIds: readonly string[] } | null;
  /** Whether a doctor can move to this stage now (ADR-0050). */
  stageOpen(id: SegmentId): boolean;
  specialtyExists(id: string): boolean;
  examName(id: string): string | null;
  /** null: an exam the catalogue no longer has. */
  usualDate(examId: string, today: string, residencyYear: number | null): string | null;
  defaultSpecialtyId: string;
}

export type UpdateResult = { ok: true; state: ProfileState } | { ok: false; message: string };

/** Rx suggests 30 minutes (board "Goal"); the doctor confirms or changes it before starting. */
export const SUGGESTED_MINUTES: DailyMinutes = 30;
export const EXAM_DATE_PASSED = 'Your exam date has passed; choose a new one.';

const fail = (message: string): UpdateResult => ({ ok: false, message });

/**
 * A stored answer the catalogue no longer knows (a retired stage, exam or specialty) counts as unanswered, so the
 * doctor is asked again instead of the request failing. An unknown stage clears the answers that hang off it, and so does
 * a closed one (ADR-0050) while onboarding is unfinished; a finished doctor on a closed stage keeps their goal.
 */
export function known(s: ProfileState, cat: CatalogueView): ProfileState {
  if (s.segment && (!cat.segment(s.segment) || (!s.completedAt && !cat.stageOpen(s.segment)))) return { ...EMPTY_PROFILE, dailyMinutes: s.dailyMinutes, completedAt: s.completedAt, planStartedAt: s.planStartedAt };
  const r = { ...s };
  if (r.specialtyId && !cat.specialtyExists(r.specialtyId)) r.specialtyId = null;
  if (r.examId && !cat.examName(r.examId)) {
    r.examId = null;
    if (r.targetDateSetBy !== 'doctor') {
      r.targetDate = null;
      r.targetDateSetBy = null;
    }
  }
  return r;
}

/**
 * A date Rx set from the calendar goes stale once its day has passed: the batch sits the next sitting. Re-derives it
 * from the calendar (India `today`). A date the doctor set is theirs: it is left as it is, and `complete` refuses it.
 * Pure; the service runs it on every read and before every save.
 */
export function freshen(s: ProfileState, cat: CatalogueView, today: string): ProfileState {
  if (!s.examId || !s.targetDate || s.targetDateSetBy === 'doctor' || daysBetween(today, s.targetDate) > 0) return s;
  const date = cat.usualDate(s.examId, today, s.residencyYear);
  return { ...s, targetDate: date, targetDateSetBy: date ? 'calendar' : null };
}

/** The profile as it stands today: unknown answers unset, a stale calendar date moved on. Run on every read and save. */
export const current = (s: ProfileState, cat: CatalogueView, today: string): ProfileState => freshen(known(s, cat), cat, today);

/**
 * Applies one save to a profile. Pure: the service runs it under the profile's row lock. A save may be partial; the
 * result must still be coherent: a stage's exam, specialty and year always fit that stage, and a usual date follows
 * its exam and the resident's year unless the doctor set the date themselves. On a finished profile every save is
 * checked as `complete` is (a whole goal, a date not passed), so a finished doctor's goal is never left half-made.
 */
export function applyUpdate(stored: ProfileState | null, body: UpdatePathProfileBody, cat: CatalogueView, today: string, now: Date): UpdateResult {
  const s: ProfileState = { ...(stored ? current(stored, cat, today) : EMPTY_PROFILE) };
  let recalc = false;

  if (body.segment !== undefined && body.segment !== s.segment) {
    const seg = cat.segment(body.segment);
    if (!seg) return fail(`Unknown stage "${body.segment}".`);
    if (!cat.stageOpen(body.segment)) return fail(`The ${seg.title} stage isn't open yet.`);
    s.segment = body.segment;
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
  const seg = s.segment ? cat.segment(s.segment) : null;
  if (!seg) return fail('Choose where you stand first.');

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
    if (body.targetDate > latestExamDate(today)) return fail(`The exam date must be within ${MAX_EXAM_YEARS_AHEAD} years.`);
    s.targetDate = body.targetDate;
    s.targetDateSetBy = 'doctor';
  } else if (s.examId && (recalc || !s.targetDate) && s.targetDateSetBy !== 'doctor') {
    s.targetDate = cat.usualDate(s.examId, today, s.residencyYear);
    s.targetDateSetBy = s.targetDate ? 'calendar' : null;
  }
  if (body.dailyMinutes !== undefined) s.dailyMinutes = body.dailyMinutes;

  if (seg.hasResidencyYear && s.residencyYear === null) return fail('Choose your year of residency.');
  // A finished profile stays finished: every later save (a switch) must leave a whole goal with a date not passed.
  if (body.complete || s.completedAt) {
    if (!s.examId || !s.targetDate || !s.dailyMinutes || (seg.hasSpecialty && !s.specialtyId)) return fail('Finish your goal and daily time first.');
    if (daysBetween(today, s.targetDate) <= 0) return fail(EXAM_DATE_PASSED);
    s.completedAt ??= now;
  }
  return { ok: true, state: s };
}

/** Where the doctor resumes: no stage yet → stage; finished → done; otherwise the goal step. */
export const stepOf = (s: ProfileState | null): OnboardingStep => (!s?.segment ? 'stage' : s.completedAt ? 'done' : 'goal');
