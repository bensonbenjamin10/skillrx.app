import { StyleSheet, View } from 'react-native';

/**
 * The small drawing before Highlight and Save section in the selection pill (boards AskRxSelect*): the highlighter's
 * sign (a letter over a thick line, as on a kept tab and the pen bar) and the Saved ribbon. 18 across, drawn from
 * views (the app has no icon font). Decorative: the action's name says what it does.
 */
export function PillIcon({ kind, tint }: { kind: 'highlight' | 'save'; tint: string }) {
  const ink = { backgroundColor: tint };
  return (
    <View style={styles.box} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {kind === 'highlight' ? (
        <>
          <View style={[styles.leg, styles.left, ink]} />
          <View style={[styles.leg, styles.right, ink]} />
          <View style={[styles.bar, ink]} />
          <View style={[styles.line, ink]} />
        </>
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
  // The kept tab's sign (13 across) at 18.
  leg: { position: 'absolute', top: 2.5, width: 1.75, height: 8.6, borderRadius: 1 },
  left: { left: 6.4, transform: [{ rotate: '21.8deg' }] },
  right: { left: 9.8, transform: [{ rotate: '-21.8deg' }] },
  bar: { position: 'absolute', left: 6.9, top: 7.4, width: 4.2, height: 1.75 },
  line: { position: 'absolute', left: 3.2, top: 13.4, width: 11.6, height: 2.6, borderRadius: 1.3 },
  ribbon: { width: RIBBON, height: 14, borderTopWidth: 1.75, borderLeftWidth: 1.75, borderRightWidth: 1.75, borderTopLeftRadius: 2.5, borderTopRightRadius: 2.5, alignItems: 'center', justifyContent: 'flex-end' },
  notch: { width: NOTCH, height: NOTCH, marginBottom: -NOTCH / 2, borderTopWidth: 1.75, borderLeftWidth: 1.75, transform: [{ rotate: '45deg' }] },
});
