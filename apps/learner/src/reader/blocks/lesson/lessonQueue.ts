import type { LessonOutcome } from '@skillrx/contracts';

/** A lesson run the server has not confirmed yet: the whole run, as the device last changed it (`at`). */
export interface UnsentRun {
  slug: string;
  blockId: string;
  stepId: string;
  outcomes: Record<string, LessonOutcome>;
  finished: boolean;
  at: string;
}

const OUTCOMES = new Set(['first-try', 'after-hint', 'shown']);
const isRun = (x: unknown): x is UnsentRun => {
  const r = x as UnsentRun;
  return (
    !!r &&
    typeof r.slug === 'string' &&
    typeof r.blockId === 'string' &&
    typeof r.stepId === 'string' &&
    typeof r.finished === 'boolean' &&
    typeof r.at === 'string' &&
    !!r.outcomes &&
    typeof r.outcomes === 'object' &&
    Object.values(r.outcomes).every((o) => OUTCOMES.has(o as string))
  );
};

/** The runs kept for `doctorId`; anything unreadable, or another doctor's, is nothing. Pure. */
export function parseUnsent(raw: string | null, doctorId: string): UnsentRun[] {
  try {
    const v = JSON.parse(raw ?? 'null') as { doctorId?: string; runs?: unknown[] } | null;
    return v?.doctorId === doctorId && Array.isArray(v.runs) ? v.runs.filter(isRun) : [];
  } catch {
    return [];
  }
}

export const serializeUnsent = (doctorId: string, runs: UnsentRun[]): string => JSON.stringify({ doctorId, runs });

/** The queue with `r` as its lesson's newest run (one per lesson: a run is sent whole). Pure. */
export const withUnsent = (q: UnsentRun[], r: UnsentRun): UnsentRun[] => [...q.filter((x) => x.slug !== r.slug || x.blockId !== r.blockId), r];

/** The queue without `r`, unless a newer change to the same lesson replaced it meanwhile. Pure. */
export const withoutUnsent = (q: UnsentRun[], r: UnsentRun): UnsentRun[] => q.filter((x) => x.slug !== r.slug || x.blockId !== r.blockId || x.at !== r.at);
