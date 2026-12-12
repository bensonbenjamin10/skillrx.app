import type { LessonRun } from '@skillrx/contracts';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

/** The topic a lesson belongs to, the doctor's saved runs in it, and what to do at the meter's limit. */
export interface LessonRunsValue {
  slug: string;
  runs: ReadonlyMap<string, LessonRun>;
  onLimit: () => void;
  /** "Keep reading" on a finished lesson: scroll on to the block after it. */
  keepReading: (blockId: string) => void;
  /** Bring a block's top back into view (a new step, or the lesson ending, changes the card's height). */
  scrollTo: (blockId: string) => void;
  /** Bring a block's foot into view when it grew below the fold (a step's result and its Next step). */
  revealEnd: (blockId: string, height: number) => void;
}

const Ctx = createContext<LessonRunsValue | null>(null);
export const useLessonRuns = (): LessonRunsValue | null => useContext(Ctx);

/** Gives every lesson in the note its saved run (from the topic's learning state) without threading it through each block. */
export function LessonRuns({
  slug,
  runs,
  onLimit,
  keepReading,
  scrollTo,
  revealEnd,
  children,
}: Omit<LessonRunsValue, 'runs'> & { runs: readonly LessonRun[]; children: ReactNode }) {
  const value = useMemo(
    () => ({ slug, runs: new Map(runs.map((r) => [r.blockId, r] as const)), onLimit, keepReading, scrollTo, revealEnd }),
    [slug, runs, onLimit, keepReading, scrollTo, revealEnd],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
