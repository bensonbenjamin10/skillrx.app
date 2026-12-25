import type { PathProfile, SegmentId, SwitchBody } from '@skillrx/contracts';
import { useRef } from 'react';
import type { Preview } from './model';

const keyOf = (segment: string | null, examId: string | null, year: number | null) => [segment, examId, year ?? ''].join('/');

/**
 * The usual date of each exam the server has previewed while the screen is open, so the month rail still names it once
 * she has picked another month. The app works out no date itself.
 */
export function useUsual(saved: PathProfile | null, patch: SwitchBody, preview: Preview) {
  const known = useRef(new Map<string, string>()).current;
  const keep = (g: PathProfile) => {
    if (g.targetDate && g.targetDateSetBy === 'calendar') known.set(keyOf(g.segment, g.examId, g.residencyYear), g.targetDate);
  };
  if (saved) keep(saved);
  if (preview.state === 'ready' && !patch.targetDate) keep(preview.data.profile);
  return (segment: SegmentId, examId: string | null, year: number | null): string | null => known.get(keyOf(segment, examId, year)) ?? null;
}
