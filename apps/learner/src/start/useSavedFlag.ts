import { useState } from 'react';
import type { Flag } from '../open/OpenFlag';
import { startDraft } from './draft';
import { flagOf } from './flagOf';
import { usePublicPlan } from './usePublicPlan';

/**
 * The exam's flag while her code is checked: the plan she is saving stays in sight. Her answers as she sent them: once
 * they are saved the draft is cleared, and the flag must not change on the way out.
 */
export function useSavedFlag(saving: boolean): Flag | null {
  const [answers] = useState(startDraft);
  const plan = usePublicPlan(answers);
  return saving ? flagOf(plan.state === 'ready' ? plan.plan : plan.last) : null;
}
