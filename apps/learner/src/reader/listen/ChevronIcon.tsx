import { StyleSheet, View } from 'react-native';

/** The speed chip's "opens a menu" mark (board ListenStates2; review U9): a chevron, drawn in `color`, 10 wide. */
export function ChevronIcon({ color }: { color: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.v, { borderColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  // Two sides of a small square, turned: the chevron's arms.
  v: { width: 6, height: 6, marginTop: -3, borderRightWidth: 1.5, borderBottomWidth: 1.5, transform: [{ rotate: '45deg' }] },
});
