import type { PublicPathPreview } from '@skillrx/contracts';
import type { StartDraft } from './draft';

/**
 * The exam's own date, as the server gave it before she moved it: kept for the visit, so the month rail can still name
 * the usual month once she has picked another. The app works out no date itself.
 */
const usual = new Map<string, string>();
const keyOf = (p: PublicPathPreview): string => [p.chosen.segment, p.chosen.examId, p.chosen.residencyYear ?? ''].join('/');

export function usualDate(p: PublicPathPreview, draft: Pick<StartDraft, 'date'>, stale: boolean): string | null {
  if (!stale && draft.date === null) usual.set(keyOf(p), p.chosen.targetDate);
  return usual.get(keyOf(p)) ?? null;
}
