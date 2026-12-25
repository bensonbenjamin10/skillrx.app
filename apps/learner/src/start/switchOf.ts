import type { SwitchBody } from '@skillrx/contracts';
import type { StartDraft } from './draft';

/** Her answers from the opening as a change to her saved goal: only what she said, the rest stays as saved. */
export function switchOf(d: StartDraft): SwitchBody {
  return {
    ...(d.segment ? { segment: d.segment } : {}),
    ...(d.residencyYear !== null ? { residencyYear: d.residencyYear } : {}),
    ...(d.specialtyId !== null ? { specialtyId: d.specialtyId } : {}),
    ...(d.examId ? { examId: d.examId } : {}),
    ...(d.date ? { targetDate: d.date } : {}),
    dailyMinutes: d.minutes,
  };
}
