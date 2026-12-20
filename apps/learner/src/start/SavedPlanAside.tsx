import { useState } from 'react';
import { startDraft } from './draft';
import { PlanAside } from './PlanAside';
import { usePublicPlan } from './usePublicPlan';

/** The web's panel while her code is checked (board OP16): the plan she is saving stays beside the code. */
export function SavedPlanAside() {
  // Her answers as she sent them: once they are saved the draft is cleared, and the panel must not change on the way out.
  const [answers] = useState(startDraft);
  const plan = usePublicPlan(answers);
  return <PlanAside step={3} plan={plan.state === 'ready' ? plan.plan : plan.last} stale={false} />;
}
