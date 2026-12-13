import { useContext, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { boxOf, type ViewNode } from '../useReaderActions';
import type { RingMark } from './noteMarks';
import { RING_LINE, type RingShape } from './ring';
import { RxNumber } from './RxNumber';
import { RxSelectContext } from './select';

/** The number is 18 across, with a 2 px gap in the page's colour all round it. */
const HALO = 22;
/** Decoration: the strip says the step to a screen reader, and the ring takes no touch. */
const DECOR = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants', pointerEvents: 'none', collapsable: false } as const;

/**
 * Rx's mark on a whole thing (a table row, a whole table, a list, a picture, a box; boards RxBlockStates and the
 * RxBlock frames): a 2 px ring in Rx's teal round it, with no halo, while it is the step Rx is on, and the mark's
 * number on the ring's line. A mark that waits is only its outlined number, in the same place, so one ring is on the
 * page at a time. Nothing inside the block changes and nothing moves: the ring is laid over the view it is the last
 * child of, at `shape`. The number is not a control (the numbers in the answer are the way to a step). The ring says
 * where it is on screen, so Rx can bring the block into view.
 */
export function RxRing({ marks, shape }: { marks: readonly RingMark[]; shape: RingShape }) {
  const t = useReaderTheme();
  const place = useContext(RxSelectContext)?.place;
  const ref = useRef<ViewNode | null>(null);
  // Marks on one whole thing have the same name, its place; a mark moved here from a row the table lost keeps its own.
  const keys = [...new Set(marks.map((m) => m.key))].join('\n');
  const { lead } = shape;
  useEffect(() => {
    if (!place || !keys) return;
    const names = keys.split('\n');
    const measure = () => boxOf(ref).then((b) => (b ? { ...b, lead } : null));
    names.forEach((k) => place(k, measure));
    return () => names.forEach((k) => place(k, null));
  }, [place, keys, lead]);
  if (marks.length === 0) return null;
  const corner = shape.numberY <= RING_LINE;
  return (
    <View ref={ref} {...DECOR} style={[styles.box, shape.box]}>
      {marks.some((m) => m.on) ? <View style={[styles.ring, { borderColor: t.teal, borderRadius: shape.radius }]} /> : null}
      {marks.map((m, i) => (
        // Two marks on one thing: the second number follows the first along the ring.
        <View key={m.n} style={[styles.number, { backgroundColor: t.page, top: shape.numberY - HALO / 2 + (corner ? 0 : i * HALO), left: (shape.numberX ?? RING_LINE / 2) - HALO / 2 + (corner ? i * HALO : 0) }]}>
          <RxNumber n={m.n} hollow={!m.on} still />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute' },
  ring: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderWidth: RING_LINE },
  number: { position: 'absolute', width: HALO, height: HALO, borderRadius: HALO / 2, alignItems: 'center', justifyContent: 'center' },
});
