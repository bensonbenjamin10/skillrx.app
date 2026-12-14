import { useContext, useEffect, useRef } from 'react';
import { Text } from 'react-native';
import { boxOf, type ViewNode } from '../useReaderActions';
import type { PartMark } from './noteMarks';
import { RxSelectContext } from './select';
import { ABOVE, lineMiddle, RxLaneContext } from './useLane';

/** Not read out: the number beside the note is the control. */
const UNSEEN = { 'aria-hidden': true } as const;
/** A word joiner: no line breaks beside it, so the run that carries it is on the line of the word that follows. */
const GLUE = '⁠';

/**
 * Where the words of one of Rx's marks begin, on the web: an anchor in the line that takes no room. The mark's number
 * is not drawn here but beside the note, level with this line (`RxLaneNumbers`): the anchor tells its block where the
 * line is, and tells the reader where the mark is on screen, so Rx can bring it into view. A mark often begins at the
 * first word of a line, and an anchor left at the end of the line above would put the number a line too high. So the
 * anchor is the glue itself, in a run of its own: it stays with the word, and it is as tall as the line's words (a
 * browser will break a line beside a view, glue or no glue). A run of text on the web is an element, measured as a
 * view is. The apps cannot measure a run inside a text: there the text's own layout says where the line is
 * (`useMarkLines`), and this is not drawn. `words`: what the mark begins with (`markWords`).
 */
export function RxMarkStart({ mark, words }: { mark: PartMark; words: string }) {
  const place = useContext(RxSelectContext)?.place;
  const lane = useContext(RxLaneContext);
  const ref = useRef<ViewNode | null>(null);
  const { key, n } = mark;
  useEffect(() => {
    if (!place) return;
    place(key, () => boxOf(ref).then((b) => (b ? { top: lineMiddle(b) - ABOVE, height: null, lead: 0 } : null)));
    return () => place(key, null);
  }, [place, key]);
  useEffect(() => {
    if (!lane) return;
    lane.set(n, { n, words, box: () => boxOf(ref) });
    return () => lane.set(n, null);
  }, [lane, n, words]);
  return <Text ref={ref as never} {...UNSEEN}>{GLUE}</Text>;
}
