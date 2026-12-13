import { StyleSheet, View } from 'react-native';

/**
 * The small drawing before Highlight and Save section in the selection pill (boards AskRxSelect*): the highlighter (a
 * marker held at 45 degrees, a line where its tip begins) and the Saved ribbon, filled on a section that is saved
 * already. 18 across, drawn from views (the app has no icon font). Decorative: the action's name says what it does.
 */
export function PillIcon({ kind, tint, filled }: { kind: 'highlight' | 'save'; tint: string; filled?: boolean }) {
  const ink = { backgroundColor: tint };
  return (
    <View style={styles.box} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {kind === 'highlight' ? (
        <View style={[styles.marker, { borderColor: tint }]}>
          <View style={[styles.tip, ink]} />
        </View>
      ) : filled ? (
        <View>
          <View style={[styles.full, ink]} />
          <View style={styles.tails}>
            <View style={[styles.tail, styles.left, { borderTopColor: tint }]} />
            <View style={[styles.tail, styles.right, { borderTopColor: tint }]} />
          </View>
        </View>
      ) : (
        <View style={[styles.ribbon, { borderColor: tint }]}>
          <View style={[styles.notch, { borderColor: tint }]} />
        </View>
      )}
    </View>
  );
}

/** The ribbon is 11 across; its notch is a square turned on its corner, as wide as the ribbon, showing its upper two sides. */
const RIBBON = 11;
const NOTCH = RIBBON / Math.SQRT2;

const styles = StyleSheet.create({
  box: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  // The marker's body, its tip down and to the left; the line across it is where the tip begins.
  marker: { width: 8, height: 13.5, borderWidth: 1.75, borderRadius: 2.4, justifyContent: 'flex-end', transform: [{ rotate: '45deg' }] },
  tip: { height: 1.75, marginBottom: 2.6 },
  ribbon: { width: RIBBON, height: 14, borderTopWidth: 1.75, borderLeftWidth: 1.75, borderRightWidth: 1.75, borderTopLeftRadius: 2.5, borderTopRightRadius: 2.5, alignItems: 'center', justifyContent: 'flex-end' },
  // The filled ribbon: its body, then two corners that leave the notch between them (each a border's triangle).
  full: { width: RIBBON, height: 14 - RIBBON / 2, borderTopLeftRadius: 2.5, borderTopRightRadius: 2.5 },
  tails: { flexDirection: 'row' },
  tail: { width: 0, height: 0, borderTopWidth: RIBBON / 2, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  left: { borderRightWidth: RIBBON / 2 },
  right: { borderLeftWidth: RIBBON / 2 },
  notch: { width: NOTCH, height: NOTCH, marginBottom: -NOTCH / 2, borderTopWidth: 1.75, borderLeftWidth: 1.75, transform: [{ rotate: '45deg' }] },
});
