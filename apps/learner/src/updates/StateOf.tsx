import { StatePanel } from '@skillrx/ui';
import { errorBody, type LoadFailure, noAnswerCopy } from '../states/failure';

/** Why an updates page did not load, with the way on: try again, or for an update that is gone, the others. */
export function StateOf({ failure, onRetry, onElse, thing }: { failure: LoadFailure; onRetry: () => void; onElse?: { label: string; onPress: () => void }; thing: 'updates' | 'this update' }) {
  const none = noAnswerCopy(failure);
  if (none) return <StatePanel title={none.title} body={none.body} actions={[{ label: none.action, onPress: onRetry }]} fill />;
  if (failure.kind === 'notFound') return <StatePanel announce="status" title="This update is no longer here" body="It may have been taken back or replaced by a newer one." actions={onElse ? [onElse] : []} fill />;
  return <StatePanel title={`Could not load ${thing}`} body={failure.kind === 'other' ? errorBody(failure) : undefined} actions={[{ label: 'Try again', onPress: onRetry }]} fill />;
}
