import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { type LoadFailure, noAnswerCopy } from '../states/failure';
import { NO_GOAL } from './view';

interface Props {
  failure: LoadFailure | null;
  onRetry: () => void;
  /** A finished doctor whose goal can no longer be planned: opens the switch. */
  onSetGoal?: () => void;
}

/**
 * The Path before its plan is in (board "Path and Library, states"): the shapes of the progress card and the rail
 * while loading, never a spinner; offline or a failure with Try again (the doctor's place in each note is on the
 * server, and the words say it is safe); and no path yet, for a goal that can no longer be planned, with the way to
 * set it.
 */
export function PathStates({ failure, onRetry, onSetGoal }: Props) {
  if (onSetGoal) return <StatePanel announce="status" title={NO_GOAL.title} body={NO_GOAL.body} actions={[{ label: NO_GOAL.action, onPress: onSetGoal }]} />;
  if (!failure) return <Skeleton bones={BONES.path} label="Loading your path" gap={space.lg} />;
  const none = noAnswerCopy(failure);
  if (none) return <StatePanel announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: onRetry }]} />;
  // The board's words, with the server's reference when it sent one (worth quoting to support).
  const ref = failure.kind === 'other' && failure.ref ? ` (Ref ${failure.ref})` : '';
  return (
    <StatePanel
      title="Couldn’t load your path"
      body={`Something went wrong, on our side or with the connection. Your place in each note is safe.${ref}`}
      actions={[{ label: 'Try again', onPress: onRetry }]}
    />
  );
}
