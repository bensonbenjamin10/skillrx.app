import type { AnswerKey, StoredPosition } from './model';

/**
 * Proof of reading before a first Finish (spine steps 8–9): the doctor's saved place is on one of the blocks that end
 * the note, the last two blocks of the note overall or at any depth (content's `endBlockIds`). The reader saves its
 * last block before it sends Finish, so a doctor who scrolled to the end always passes; a client that never opened
 * the note, or stopped halfway, does not.
 */
export const reachedEnd = (key: Pick<AnswerKey, 'endBlockIds'>, position: Pick<StoredPosition, 'blockId'> | null): boolean =>
  !!position && key.endBlockIds.includes(position.blockId);
