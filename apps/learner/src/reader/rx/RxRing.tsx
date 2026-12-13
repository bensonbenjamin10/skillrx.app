import { useContext, useEffect, useRef } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useMarksDoor } from '../marks/MarksDoor';
import { useReaderTheme } from '../theme';
import { boxOf, type ViewNode } from '../useReaderActions';
import { KEPT_TAB, KeptTab } from './KeptTab';
import { TAB, type RingMark } from './noteMarks';
import { RING_LINE, type RingShape } from './ring';
import { RxNumber } from './RxNumber';
import { RxSelectContext } from './select';

/** The number is 18 across, with a 2 px gap in the page's colour all round it. */
const HALO = 22;
/** On a place the doctor has kept, the number stands on their yellow: 3 px of it all round, inside a 1 px edge. */
const DISC = 26;
/** The doctor's tab stands in a 2 px ring of the page's colour. */
const TAB_HALO = KEPT_TAB + 4;
/**
 * The tab's button reaches 44 px up, down and outward; less toward the block's own words, whose taps are theirs. The
 * web knows no `hitSlop`: there the button itself is that box, and the tab is drawn inside it where it stood.
 */
const TAB_SLOP = { top: 10, bottom: 10, left: 14, right: 6 } as const;
const WEB = Platform.OS === 'web';
const REACH = WEB ? TAB_SLOP : { top: 0, bottom: 0, left: 0, right: 0 };
/** Decoration: the strip says the step to a screen reader, and the ring takes no touch. */
const DECOR = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants', pointerEvents: 'none', collapsable: false } as const;

/**
 * Rx's mark on a whole thing (a table row, a whole table, a list, a picture, a box; boards RxBlockStates and the
 * RxBlock frames): a 2 px ring in Rx's teal round it, with no halo, while it is the step Rx is on, and the mark's
 * number on the ring's line. A mark that waits is only its outlined number, in the same place, so one ring is on the
 * page at a time. Nothing inside the block changes and nothing moves: the ring is laid over the view it is the last
 * child of, at `shape`. The number is not a control (the numbers in the answer are the way to a step). The ring says
 * where it is on screen, so Rx can bring the block into view. Where the doctor has kept the thing (board KeepLook): while
 * Rx marks it, its number stands on a yellow disc; with no mark of Rx's on it, the doctor's tab stands where the number
 * stood, and no ring is drawn. The tab is a button: it opens that mark in My marks, where it can be removed ("Keep them"
 * rule 8). Its target reaches 44 px in the apps, away from the block's own words; nothing else of the box takes a touch.
 */
export function RxRing({ marks, shape }: { marks: readonly RingMark[]; shape: RingShape }) {
  const t = useReaderTheme();
  const place = useContext(RxSelectContext)?.place;
  const door = useMarksDoor();
  const ref = useRef<ViewNode | null>(null);
  const tab = marks.find((m) => m.n === TAB);
  // Marks on one whole thing have the same name, its place; a mark moved here from a row the table lost keeps its own.
  const keys = [...new Set(marks.filter((m) => m.n !== TAB).map((m) => m.key))].join('\n');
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
  const centre = { x: shape.numberX ?? RING_LINE / 2, y: shape.numberY };
  if (tab)
    return (
      <View pointerEvents={door ? 'box-none' : 'none'} collapsable={false} style={[styles.box, shape.box]}>
        <Pressable
          disabled={!door}
          accessibilityRole="button"
          accessibilityLabel={door?.nameOf(tab.key, !!tab.rx) ?? (tab.rx ? 'Kept from Rx' : 'Your highlight')}
          onPress={() => door?.open(tab.key)}
          hitSlop={WEB ? undefined : TAB_SLOP}
          style={({ pressed }) => [styles.tabButton, { top: centre.y - TAB_HALO / 2 - REACH.top, left: centre.x - TAB_HALO / 2 - REACH.left, paddingTop: REACH.top, paddingBottom: REACH.bottom, paddingLeft: REACH.left, paddingRight: REACH.right }, pressed && styles.pressed]}
        >
          <View style={[styles.tabHalo, { backgroundColor: t.page }]}>
            <KeptTab rx={!!tab.rx} decor />
          </View>
        </Pressable>
      </View>
    );
  return (
    <View ref={ref} {...DECOR} style={[styles.box, shape.box]}>
      {marks.some((m) => m.on) ? <View style={[styles.ring, { borderColor: t.teal, borderRadius: shape.radius }]} /> : null}
      {marks.map((m, i) => (
        // Two marks on one thing: the second number follows the first along the ring.
        <View
          key={m.n}
          style={[
            styles.number,
            { backgroundColor: t.page, top: centre.y - HALO / 2 + (corner ? 0 : i * HALO), left: centre.x - HALO / 2 + (corner ? i * HALO : 0) },
            m.kept ? { width: DISC, height: DISC, borderRadius: DISC / 2, margin: (HALO - DISC) / 2, borderWidth: 1, backgroundColor: t.keptTab, borderColor: t.keptEdge } : null,
          ]}
        >
          <RxNumber n={m.n} hollow={!m.on} still />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute' },
  ring: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderWidth: RING_LINE },
  pressed: { opacity: 0.6 },
  tabButton: { position: 'absolute' },
  tabHalo: { width: TAB_HALO, height: TAB_HALO, borderRadius: TAB_HALO / 2, alignItems: 'center', justifyContent: 'center' },
  number: { position: 'absolute', width: HALO, height: HALO, borderRadius: HALO / 2, alignItems: 'center', justifyContent: 'center' },
});
