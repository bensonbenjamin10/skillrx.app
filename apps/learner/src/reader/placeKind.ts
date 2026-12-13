import type { ActionPlace, Block } from '@skillrx/contracts';
import type { PlaceKind } from '../actions/surface';

/** What a place is among these blocks: a label of a labelled picture, a video (or one of its chapters), or anything else. */
export function kindOf(blocks: readonly Block[], place: ActionPlace): PlaceKind {
  const b = blocks.find((x) => x.id === place.block);
  if (b?.type === 'labelled-image') return place.part && b.labels.some((l) => l.id === place.part) ? 'label' : 'other';
  if (b?.type === 'video') return !place.part || b.chapters.some((c) => c.id === place.part) ? 'video' : 'other';
  return 'other';
}
