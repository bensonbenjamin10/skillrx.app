import { createContext, useContext } from 'react';

/** Told when a step shows its result (right, wrong or the answer shown), so the running card can bring its foot into view. */
export const StepResult = createContext<(() => void) | null>(null);
export const useStepResult = (): (() => void) | null => useContext(StepResult);
