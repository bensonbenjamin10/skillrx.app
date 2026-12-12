import type { Library } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import type { StateAction } from '@skillrx/ui';
import { type LoadFailure, noAnswerCopy } from '../states/failure';
import { BACK_TO_OWN, comingCopy } from './view';

interface Props {
  failure: LoadFailure | null;
  onRetry: () => void;
  /** Loaded, but nothing is published for the doctor's subject yet. */
  coming?: Library;
  /** Opens the subject that has notes meanwhile. */
  onElsewhere?: () => void;
  /** In a subject opened meanwhile: the way back to the doctor's own, beside Try again. */
  onOwn?: () => void;
}

/**
 * The Library before its list is in (board "Path and Library, states"): the shapes of the Continue card and the list
 * while loading, never a spinner; offline or a failure with Try again (the doctor's place in each note is on the
 * server, and the words say it is safe); and a subject whose notes are still being written, with the subject that has
 * some to open meanwhile. A failure inside a subject opened meanwhile also offers the way back to the doctor's own.
 */
export function LibraryStates({ failure, onRetry, coming, onElsewhere, onOwn }: Props) {
  if (coming) {
    const c = comingCopy(coming);
    return <StatePanel announce="status" title={c.title} body={c.body} actions={c.action && onElsewhere ? [{ label: c.action, onPress: onElsewhere, kind: 'secondary' }] : []} />;
  }
  if (!failure) return <Skeleton bones={BONES.library} label="Loading the library" gap={space.lg} />;
  const back: StateAction[] = onOwn ? [{ label: BACK_TO_OWN, onPress: onOwn, kind: 'quiet' }] : [];
  const none = noAnswerCopy(failure);
  if (none) return <StatePanel announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: onRetry }, ...back]} />;
  // The board's words, with the server's reference when it sent one (worth quoting to support).
  const ref = failure.kind === 'other' && failure.ref ? ` (Ref ${failure.ref})` : '';
  return (
    <StatePanel
      title="Couldn’t load the library"
      body={`Something went wrong, on our side or with the connection. Your place in each note is safe.${ref}`}
      actions={[{ label: 'Try again', onPress: onRetry }, ...back]}
    />
  );
}
