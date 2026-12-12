import type { LessonOutcome } from '@skillrx/contracts';
import { useState } from 'react';
import { outcomeOf } from './lessonModel';
import type { StepPhase } from './StepFooter';

/** The tries on one step: checks made, whether the hint was opened or the answer shown, and the phase they lead to. */
export function useStepTries() {
  const [checks, setChecks] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [shown, setShown] = useState(false);
  const [phase, setPhase] = useState<StepPhase>('answering');
  return {
    checks,
    hinted,
    shown,
    phase,
    hint: () => setHinted(true),
    /** Record a check: right moves to done, wrong asks for another try. */
    check: (right: boolean) => {
      setChecks((n) => n + 1);
      setPhase(right ? 'right' : 'wrong');
    },
    retry: () => setPhase('answering'),
    show: () => {
      setShown(true);
      setPhase('right');
    },
    /** Two wrong checks open "Show answer". */
    canShow: checks >= 2,
    outcome: (): LessonOutcome => outcomeOf(checks, hinted, shown),
  };
}
