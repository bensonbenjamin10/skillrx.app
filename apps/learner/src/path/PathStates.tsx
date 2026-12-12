import { radius } from '@skillrx/tokens';
import { Skeleton, StatePanel } from '@skillrx/ui';
import { type LoadFailure, noAnswerCopy } from '../states/failure';
import { NO_GOAL } from './view';

/** The rail's card, as one shape (board "States", Path loading). */
const RAIL = [{ h: 320, r: radius.xxl }];

interface Props {
  failure: LoadFailure | null;
  onRetry: () => void;
  /** A finished doctor whose goal can no longer be planned: opens the switch. */
  onSetGoal?: () => void;
}

/**
 * The Path before its plan is in (board "Path and Library, states"): the shape of the rail while loading (the progress
 * card's shape sits in the page's head, where the card will), never a spinner; offline or a failure with Try again (the doctor's place in each note is on the
 * server, and the words say it is safe); and no path yet, for a goal that can no longer be planned, with the way to
 * set it.
 */
export function PathStates({ failure, onRetry, onSetGoal }: Props) {
  if (onSetGoal) return <StatePanel level={2} announce="status" title={NO_GOAL.title} body={NO_GOAL.body} actions={[{ label: NO_GOAL.action, onPress: onSetGoal }]} />;
  if (!failure) return <Skeleton bones={RAIL} label="Loading your path" />;
  const none = noAnswerCopy(failure);
  if (none) return <StatePanel level={2} announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: onRetry }]} />;
  // The board's words, with the server's reference when it sent one (worth quoting to support).
  const ref = failure.kind === 'other' && failure.ref ? ` (Ref ${failure.ref})` : '';
  return (
    <StatePanel
      level={2}
      title="Couldn’t load your path"
      body={`Something went wrong, on our side or with the connection. Your place in each note is safe.${ref}`}
      actions={[{ label: 'Try again', onPress: onRetry }]}
    />
  );
}
