import { StyleSheet, View } from 'react-native';

/**
 * A 20-point pencil drawn as shapes (the app has no icon font): a slanted outlined shaft over a short base line.
 * Decorative: the button around it carries the label.
 */
export function PencilIcon({ tint }: { tint: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.shaft, { borderColor: tint }]} />
      <View style={[styles.base, { backgroundColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  shaft: { position: 'absolute', top: 6, width: 16, height: 6, borderWidth: 1.6, borderRadius: 1.5, transform: [{ rotate: '-45deg' }] },
  base: { position: 'absolute', bottom: 1, left: 2, width: 16, height: 1.6, borderRadius: 1 },
});
