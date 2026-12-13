import { useContext, useEffect, useRef } from 'react';
import { topOf, type ViewNode } from '../useReaderActions';
import type { PartMark } from './noteMarks';
import { RxNumber } from './RxNumber';
import { RxSelectContext } from './select';

/**
 * The number of one of Rx's marks on words, where it is drawn in the note's text: solid on the step Rx is on, an outline otherwise. It
 * tells the reader where it is on screen (so Rx can bring it into view), and a tap makes it the step Rx shows.
 */
export function RxNoteNumber({ mark }: { mark: PartMark }) {
  const c = useContext(RxSelectContext);
  const ref = useRef<ViewNode | null>(null);
  const place = c?.place;
  const { key } = mark;
  useEffect(() => {
    if (!place) return;
    place(key, () => topOf(ref).then((top) => (top === null ? null : { top, height: null, lead: 0 })));
    return () => place(key, null);
  }, [place, key]);
  return <RxNumber n={mark.n} hollow={!mark.on} nodeRef={ref} onPress={c ? () => c.onMark(mark.n) : undefined} label={`Rx’s mark ${mark.n}: show this step`} />;
}
