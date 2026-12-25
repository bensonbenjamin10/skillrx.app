import type { PublicPathPreview } from '@skillrx/contracts';

/**
 * Each exam's own date, as the server gave it before she moved it: kept for the visit, so the month rail can still name
 * the usual month once she has picked another. The app works out no date itself.
 */
const usual = new Map<string, string>();
const keyOf = (segment: string, examId: string, year: number | null): string => [segment, examId, year ?? ''].join('/');

/** Call with a plan made for the answers in hand; `moved`: she has set the date herself, so the plan's is not the usual. */
export function noteUsual(p: PublicPathPreview, moved: boolean): void {
  if (!moved) usual.set(keyOf(p.chosen.segment, p.chosen.examId, p.chosen.residencyYear), p.chosen.targetDate);
}
export const usualDate = (segment: string, examId: string, year: number | null): string | null => usual.get(keyOf(segment, examId, year)) ?? null;
