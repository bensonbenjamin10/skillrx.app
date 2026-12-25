import { StatePanel } from '@skillrx/ui';
import { PLAN_OFFLINE } from './errors';

/** The plan could not be made (OP18): offline says her answers are kept; anything else, the shared words and Try again. */
export function PlanProblem({ message, onRetry }: { message: string; onRetry: () => void }) {
  const offline = message === PLAN_OFFLINE.title;
  return (
    <StatePanel
      announce={offline ? 'status' : undefined}
      title={offline ? PLAN_OFFLINE.title : 'Couldn’t make your plan'}
      body={offline ? PLAN_OFFLINE.body : message}
      actions={[{ label: 'Try again', onPress: onRetry }]}
    />
  );
}
