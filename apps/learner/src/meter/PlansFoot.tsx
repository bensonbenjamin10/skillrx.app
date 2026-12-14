import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { PRIVACY_URL, TERMS_URL, type FootLines } from '../checkout/storeWords';

/**
 * The small lines under the plans' button (R1-160, rules 3 and 10; boards "Store purchase"): how this device pays, the
 * renewal at the store's price, and, in the apps, the Terms of use and Privacy links the stores ask for. While the
 * store's price is coming, the renewal line's room is kept as a bone, so the sheet does not grow when it lands (U3).
 * Each link is a 44pt target without making the line taller (L7).
 */
export function PlansFoot({ lines, links, renewalPending }: FootLines) {
  return (
    <View style={styles.box}>
      {lines.map((l) => (
        <Text key={l} style={styles.small}>{l}</Text>
      ))}
      {renewalPending ? (
        <View style={[styles.pending, { height: type.small.line * renewalPending }]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: renewalPending }, (_, i) => (
            <View key={i} style={[styles.bone, i === renewalPending - 1 && styles.boneShort]} />
          ))}
        </View>
      ) : null}
      {links ? (
        <View style={styles.links}>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(TERMS_URL)} style={styles.target}>
            <Text style={[styles.small, styles.link]}>Terms of use</Text>
          </Pressable>
          <Text style={styles.small} aria-hidden accessibilityElementsHidden importantForAccessibility="no">·</Text>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(PRIVACY_URL)} style={styles.target}>
            <Text style={[styles.small, styles.link]}>Privacy</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** What the target adds above and below a small line to reach 44pt, taken back by a negative margin. */
const REACH = (touchTarget - type.small.line) / 2;

const styles = StyleSheet.create({
  box: { gap: space.sm },
  small: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted, textAlign: 'center' },
  pending: { justifyContent: 'space-around', alignItems: 'center' },
  bone: { width: '90%', height: type.small.size - space.xs, borderRadius: radius.xs, backgroundColor: color.skeleton },
  boneShort: { width: '60%' },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.xs },
  target: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: space.xs, marginVertical: -REACH },
  link: { color: color.tealText },
});
