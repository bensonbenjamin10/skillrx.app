import { color, font, space, type } from '@skillrx/tokens';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { PRIVACY_URL, TERMS_URL } from '../checkout/storeWords';

/**
 * The small lines under the plans' button (R1-160, rules 3 and 10; boards "Store purchase"): how this device pays, the
 * renewal at the store's price, and, in the apps, the Terms of use and Privacy links the stores ask for.
 */
export function PlansFoot({ lines, links }: { lines: string[]; links: boolean }) {
  return (
    <View style={styles.box}>
      {lines.map((l) => (
        <Text key={l} style={styles.small}>{l}</Text>
      ))}
      {links ? (
        <View style={styles.links}>
          <Text accessibilityRole="link" style={[styles.small, styles.link]} onPress={() => void Linking.openURL(TERMS_URL)}>Terms of use</Text>
          <Text style={styles.small} aria-hidden accessibilityElementsHidden importantForAccessibility="no">·</Text>
          <Text accessibilityRole="link" style={[styles.small, styles.link]} onPress={() => void Linking.openURL(PRIVACY_URL)}>Privacy</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm },
  small: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted, textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: space.xs },
  link: { color: color.tealText },
});
