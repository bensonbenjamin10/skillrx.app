import { StyleSheet, View } from 'react-native';

/**
 * The daily limit's clock (boards "Daily limit", D-89): a ring and two hands, drawn without an icon font, 14 wide in
 * `color`. Decoration only: the words beside it say the time.
 */
export function ClockGlyph({ color }: { color: string }) {
  return (
    <View style={[styles.ring, { borderColor: color }]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.up, { backgroundColor: color }]} />
      <View style={[styles.across, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
  up: { position: 'absolute', left: 4.75, top: 1.5, width: 1.5, height: 4.5 },
  across: { position: 'absolute', left: 4.75, top: 4.5, width: 3.5, height: 1.5 },
});
