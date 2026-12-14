import { useContext, useEffect, useRef } from 'react';
import { Platform, Text, View } from 'react-native';
import { boxOf, type ViewNode } from '../useReaderActions';
import type { PartMark } from './noteMarks';
import { RxSelectContext } from './select';
import { lineMiddle, RxLaneContext } from './useLane';

const WEB = Platform.OS === 'web';
/** Not read out: the number beside the note is the control. */
const UNSEEN = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
/** A word joiner: no line breaks beside it, so what carries it is on the line of the word that follows. */
const GLUE = '\u2060';
/** In the apps the anchor is a view on the words' baseline, 1 px tall and with no width. */
const ON_BASELINE = { width: 0, height: 1 } as const;
/** A number's top edge stood this far above the middle of its line when it was drawn in the line. */
const ABOVE = 9;

/**
 * Where the words of one of Rx's marks begin: an anchor in the line that takes no room. The mark's number is not
 * drawn here but beside the note, level with this line (`RxLaneNumbers`): the anchor tells its block where the line
 * is, and tells the reader where the mark is on screen, so Rx can bring it into view. A mark often begins at the first
 * word of a line, and an anchor left at the end of the line above would put the number a line too high. So it is glued
 * to its word. On the web the anchor is the glue itself, in a run of its own, which is as tall as the line's words (a
 * browser will break a line beside a view, glue or no glue). The apps cannot measure a run of text, so there it is a
 * view with the glue after it.
 */
export function RxMarkStart({ mark }: { mark: PartMark }) {
  const place = useContext(RxSelectContext)?.place;
  const lane = useContext(RxLaneContext);
  const ref = useRef<ViewNode | null>(null);
  const { key, n, on } = mark;
  useEffect(() => {
    if (!place) return;
    place(key, () => boxOf(ref).then((b) => (b ? { top: lineMiddle(b) - ABOVE, height: null, lead: 0 } : null)));
    return () => place(key, null);
  }, [place, key]);
  useEffect(() => {
    if (!lane) return;
    lane.set(n, { n, on, node: ref });
    return () => lane.set(n, null);
  }, [lane, n, on]);
  // A run of text on the web is an element that is measured as a view is.
  if (WEB) return <Text ref={ref as never} {...UNSEEN}>{GLUE}</Text>;
  return (
    <>
      <View ref={ref} {...UNSEEN} pointerEvents="none" collapsable={false} style={ON_BASELINE} />
      {GLUE}
    </>
  );
}
