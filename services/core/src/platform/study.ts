import type { SegmentId } from '@skillrx/contracts';

/**
 * Port: what a doctor studies, as search scopes it (ADR-0014 §5): the specialty whose textbook they learn on (the
 * planner's rule: their own, or the pilot subject's for stages without one) and their depth (null before onboarding
 * sets one), and a resident's year (null for everyone else; "How others answered" compares within it, R1-271). Bound at the composition root to path's DoctorStudyService, so learning never imports path, which plans
 * from learning.
 */
export interface DoctorStudy {
  studyOf(doctorId: string): Promise<{ specialtyId: string; segment: SegmentId | null; residencyYear: number | null }>;
}
export const DOCTOR_STUDY = Symbol('DOCTOR_STUDY');
