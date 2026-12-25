import { radius } from '@skillrx/tokens';
import { Skeleton } from '@skillrx/ui';

/** Her plan while it is made (OP18, "Plan loading"): the plan's own shapes, never a spinner. */
export function PlanLoading() {
  return <Skeleton label="Making your plan" bones={[{ h: 56, w: '50%' }, { h: 20, w: '70%' }, { h: 14, w: '100%' }, { h: 14, w: '55%' }, { h: 72, r: radius.lg }]} />;
}
