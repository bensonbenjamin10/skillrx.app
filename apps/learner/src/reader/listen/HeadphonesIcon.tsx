import { StyleSheet, View } from 'react-native';

/** The Listen mark (boards Listen*): a headband over two ear cups, drawn in `color`, 22 wide. */
export function HeadphonesIcon({ color }: { color: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.band, { borderColor: color }]} />
      <View style={[styles.cup, styles.left, { backgroundColor: color }]} />
      <View style={[styles.cup, styles.right, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 22, height: 20 },
  band: { position: 'absolute', top: 1, left: 1, width: 20, height: 14, borderWidth: 2, borderBottomWidth: 0, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  cup: { position: 'absolute', bottom: 1, width: 6, height: 9, borderRadius: 2 },
  left: { left: 0 },
  right: { right: 0 },
});
