import type { PublicPathPreview, PublicPreviewOptions, PublicPreviewParams } from '@skillrx/contracts';
import { PublicPreviewParams as Params } from '@skillrx/contracts';
import { NOT_GIVEN } from './plan-view';
import { REFUSED, type PublicSource } from './source';

export type PreviewAnswer =
  | { status: 200; body: PublicPathPreview }
  | { status: 400; body: { error: 'VALIDATION_FAILED' } }
  | { status: 502; body: { error: 'DEPENDENCY_UNAVAILABLE' } };

const offered = (p: PublicPreviewParams, o: PublicPreviewOptions): boolean => {
  const stage = o.segments.find((s) => s.id === p.segment);
  if (!stage) return false;
  const given = (v: string) => v !== NOT_GIVEN;
  if (given(p.specialtyId) && (!stage.hasSpecialty || !o.specialties.some((s) => s.id === p.specialtyId))) return false;
  if (given(p.residencyYear) && (!stage.hasResidencyYear || !['1', '2', '3'].includes(p.residencyYear))) return false;
  if (given(p.examId) && !stage.examIds.includes(p.examId)) return false;
  return o.dailyMinutes.some((m) => String(m) === p.minutes);
};

/**
 * The site's /plan-preview route (ADR-0020 §2): a choice outside the preview's own options is refused here, without a
 * call to the API; a choice the API refuses is 400; an API that cannot answer is 502.
 */
export async function previewAnswer(raw: unknown, source: PublicSource): Promise<PreviewAnswer> {
  const parsed = Params.safeParse(raw);
  if (!parsed.success) return { status: 400, body: { error: 'VALIDATION_FAILED' } };
  const base = await source.pathPreview();
  if (!base) return { status: 502, body: { error: 'DEPENDENCY_UNAVAILABLE' } };
  if (!offered(parsed.data, base.options)) return { status: 400, body: { error: 'VALIDATION_FAILED' } };
  const plan = await source.pathPreviewFor(parsed.data);
  if (plan === REFUSED) return { status: 400, body: { error: 'VALIDATION_FAILED' } };
  if (!plan) return { status: 502, body: { error: 'DEPENDENCY_UNAVAILABLE' } };
  return { status: 200, body: plan };
}
