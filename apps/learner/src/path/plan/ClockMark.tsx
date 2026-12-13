import { color } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

/** A 14-point clock drawn from a ring and two hands (the app has no icon font), before "Today's topics stay…". Decorative. */
export function ClockMark() {
  return (
    <View style={styles.ring} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.hand, styles.up]} />
      <View style={[styles.hand, styles.right]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: color.muted },
  hand: { position: 'absolute', backgroundColor: color.muted, borderRadius: 1 },
  up: { left: 4.75, top: 1.5, width: 1.5, height: 4.5 },
  right: { left: 4.75, top: 4.5, width: 4, height: 1.5 },
});
