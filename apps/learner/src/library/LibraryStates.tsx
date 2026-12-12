import type { Library } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { errorBody, type LoadFailure, noAnswerCopy } from '../states/failure';
import { comingCopy } from './view';

interface Props {
  failure: LoadFailure | null;
  onRetry: () => void;
  /** Loaded, but nothing is published for the doctor's subject yet. */
  coming?: Library;
  /** Opens the subject that has notes meanwhile. */
  onElsewhere?: () => void;
}

/**
 * The Library before its list is in (board "Path and Library, states"): the shapes of the Continue card and the list
 * while loading, never a spinner; offline or a failure with Try again (the doctor's place in each note is on the
 * server, and the words say it is safe); and a subject whose notes are still being written, with the subject that has
 * some to open meanwhile.
 */
export function LibraryStates({ failure, onRetry, coming, onElsewhere }: Props) {
  if (coming) {
    const c = comingCopy(coming);
    return <StatePanel announce="status" title={c.title} body={c.body} actions={c.action && onElsewhere ? [{ label: c.action, onPress: onElsewhere, kind: 'secondary' }] : []} />;
  }
  if (!failure) return <Skeleton bones={BONES.library} label="Loading the library" gap={space.lg} />;
  const none = noAnswerCopy(failure);
  if (none) return <StatePanel announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: onRetry }]} />;
  return (
    <StatePanel
      title="Couldn’t load the library"
      body={`Your place in each note is safe. ${errorBody(failure.kind === 'other' ? failure : { cause: 'server', ref: null })}`}
      actions={[{ label: 'Try again', onPress: onRetry }]}
    />
  );
}
