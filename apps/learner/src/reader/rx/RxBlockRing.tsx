import { useReaderLayout } from '@skillrx/ui';
import { useNoteScale } from '../textSize';
import { ringOfBlock } from './ring';
import { RxRing } from './RxRing';
import { useRings } from './select';

/**
 * Rx's ring round a whole block of the note (a list, a box, a case, a question), for the blocks whose view fills the
 * column: the last child of the view that wraps the block. A table and a picture draw their own (`TableView`,
 * `PictureFrame`), and a paragraph or a heading marked whole is words.
 */
export function RxBlockRing({ block }: { block: { id: string; type: string } }) {
  const marks = useRings(block.id);
  const scale = useNoteScale();
  const phone = useReaderLayout().layoutClass === 'phone';
  const shape = marks.length > 0 ? ringOfBlock(block.type, scale, phone) : null;
  return shape ? <RxRing marks={marks} shape={shape} /> : null;
}
