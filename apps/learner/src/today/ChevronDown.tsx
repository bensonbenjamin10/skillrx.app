import { StyleSheet, View } from 'react-native';

/** A 16-point down chevron drawn as a turned corner (the app has no icon font). Decorative. */
export function ChevronDown({ tint }: { tint: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.corner, { borderColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  corner: { width: 7, height: 7, marginTop: -4, borderRightWidth: 1.6, borderBottomWidth: 1.6, transform: [{ rotate: '45deg' }] },
});
