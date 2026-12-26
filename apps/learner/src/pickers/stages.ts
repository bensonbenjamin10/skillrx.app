import type { PublicPreviewOptions } from '@skillrx/contracts';

/** Closed stages (ADR-0050): offered to no one new, but a doctor already on one keeps it and still sees its names. */

/** The catalogue with every stage and exam in it, to name a goal already saved. Never for a list of choices. */
export function withClosed(o: PublicPreviewOptions): PublicPreviewOptions {
  return o.closed ? { ...o, segments: [...o.closed.segments, ...o.segments], exams: [...o.closed.exams, ...o.exams] } : o;
}

/** A stage no one can move to now. */
export const isClosed = (o: PublicPreviewOptions, segment: string | null): boolean => !!segment && !o.segments.some((s) => s.id === segment);

/** What this doctor can choose: the open stages, and her own if it has closed since she chose it. */
export function choicesFor(o: PublicPreviewOptions, segment: string | null): PublicPreviewOptions {
  const own = o.closed?.segments.find((s) => s.id === segment);
  if (!own) return o;
  return { ...o, segments: [own, ...o.segments], exams: [...o.closed!.exams.filter((e) => own.examIds.includes(e.id)), ...o.exams] };
}
