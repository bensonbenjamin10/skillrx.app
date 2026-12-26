import type { PublicPathPreview, PublicPreviewParams } from '@skillrx/contracts';

/**
 * "Not given" in a path of the preview: the contracts' NOT_GIVEN, repeated here so the browser's script does not pull
 * in the contracts package (a test checks they agree).
 */
export const NOT_GIVEN = '-';

/** What a visitor says of themselves. The minutes are not here: one answer of the server's holds every daily time. */
export interface PlanChoice {
  segment: string;
  specialtyId: string | null;
  residencyYear: number | null;
  examId: string;
}

export const choiceOf = ({ chosen }: PublicPathPreview): PlanChoice => ({ segment: chosen.segment, specialtyId: chosen.specialtyId, residencyYear: chosen.residencyYear, examId: chosen.examId });

/**
 * The route's five places for a choice. An answer the stage does not ask for is NOT_GIVEN, so changing the stage never
 * sends a specialty, a year or an exam the catalogue would refuse.
 */
export function paramsFor(choice: PlanChoice, options: PublicPathPreview['options']): PublicPreviewParams {
  const stage = options.segments.find((s) => s.id === choice.segment);
  return {
    segment: choice.segment,
    specialtyId: stage?.hasSpecialty && choice.specialtyId ? choice.specialtyId : NOT_GIVEN,
    residencyYear: stage?.hasResidencyYear && choice.residencyYear ? String(choice.residencyYear) : NOT_GIVEN,
    examId: stage?.examIds.includes(choice.examId) ? choice.examId : NOT_GIVEN,
    minutes: String(options.dailyMinutes[0] ?? 15),
  };
}

export const previewPath = (p: PublicPreviewParams) =>
  `/plan-preview/${[p.segment, p.specialtyId, p.residencyYear, p.examId, p.minutes].map(encodeURIComponent).join('/')}`;

/** The live notes over all specialties; null when the server did not say. */
export function liveNotes(p: PublicPathPreview | null): number | null {
  const counts = p?.options.specialties.map((s) => s.notes) ?? [];
  return counts.length && counts.every((n) => n !== null) ? counts.reduce<number>((a, n) => a + n!, 0) : null;
}

/** The specialties with live notes, as the pickers name them ("General Medicine"). */
export const readySpecialties = (p: PublicPathPreview) => p.options.specialties.filter((s) => (s.notes ?? 0) > 0);
