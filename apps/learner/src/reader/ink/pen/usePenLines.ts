import { useEffect, useMemo, useSyncExternalStore } from 'react';
import type { InkLine } from '../engine';
import type { InkPlan } from '../plan';
import { NO_STEPS, shownLines } from './steps';
import type { PenWiring } from './wiring';

const unsubscribed = () => () => {};
const noSteps = () => NO_STEPS;
const NOTHING: ReadonlySet<string> = new Set();
const nothing = () => NOTHING;

/**
 * Her saved ink with this session's strokes (R1-167), read where the ink is planned (`InkProvider`) and not in the
 * reader: a lift or an eraser hit redraws the note's ink, not the whole reader (review M2). Without the pen, her ink as
 * loaded.
 */
export function usePenLines(saved: readonly InkLine[] | null, pen: PenWiring | undefined): readonly InkLine[] | null {
  const steps = useSyncExternalStore(pen?.store.subscribe ?? unsubscribed, pen?.store.get ?? noSteps);
  const hiding = useSyncExternalStore(pen?.hiding.subscribe ?? unsubscribed, pen?.hiding.get ?? nothing);
  const refused = useSyncExternalStore(pen?.refused.subscribe ?? unsubscribed, pen?.refused.get ?? nothing);
  return useMemo(() => (pen ? shownLines(saved, steps, refused.size ? new Set([...hiding, ...refused]) : hiding) : saved), [pen, saved, steps, hiding, refused]);
}

/** Tells the pen what lies over the words as planned now: what its eraser meets. */
export function useEraserSees(plan: InkPlan, pen: PenWiring | undefined): void {
  useEffect(() => {
    if (pen) pen.over.current = plan.over;
  }, [plan, pen]);
}
