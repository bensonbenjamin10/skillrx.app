import { StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';

/** The tab is 20 across (board KeepLook), with a 1 px edge that tells it from the page and from a Trap's amber edge. */
export const KEPT_TAB = 20;

/**
 * The doctor's own sign on a kept whole thing (a table row, a table, a list, a picture, a box; board KeepLook,
 * Decision Log D-59): the highlighter's sign, a letter over a thick line, in ink on the highlight yellow. It stands
 * where Rx's number stood. No ring, no band, nothing inside the block tinted. `rx`: kept from one of Rx's answers.
 * `decor`: what holds it says what it is (the tab's button in the note, a row of My marks), so the drawing is not named
 * again. Drawn as shapes (the app has no icon font).
 */
export function KeptTab({ rx, decor }: { rx: boolean; decor?: boolean }) {
  const t = useReaderTheme();
  const ink = { backgroundColor: t.onKept };
  return (
    <View {...(decor ? HIDDEN : { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: rx ? 'Kept from Rx' : 'Your highlight' })} style={[styles.tab, { backgroundColor: t.keptTab, borderColor: t.keptEdge }]}>
      <View style={styles.sign}>
        <View style={[styles.leg, styles.left, ink]} />
        <View style={[styles.leg, styles.right, ink]} />
        <View style={[styles.bar, ink]} />
        <View style={[styles.line, ink]} />
      </View>
    </View>
  );
}

const HIDDEN = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

const styles = StyleSheet.create({
  tab: { width: KEPT_TAB, height: KEPT_TAB, borderRadius: KEPT_TAB / 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  // The pen bar's highlighter sign at 13 across: a letter A (two legs and its bar) over the highlighter's line.
  sign: { width: 13, height: 13 },
  leg: { position: 'absolute', top: 2, width: 1.4, height: 6.2, borderRadius: 1 },
  left: { left: 4.7, transform: [{ rotate: '21.8deg' }] },
  right: { left: 6.9, transform: [{ rotate: '-21.8deg' }] },
  bar: { position: 'absolute', left: 5, top: 5.4, width: 3, height: 1.3 },
  line: { position: 'absolute', left: 2.4, top: 9.8, width: 8.2, height: 2, borderRadius: 1 },
});
