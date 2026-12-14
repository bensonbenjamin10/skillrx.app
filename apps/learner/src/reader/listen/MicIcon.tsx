import { StyleSheet, View } from 'react-native';

/** The microphone on the player's Ask (boards Listen*): a capsule over its cradle, drawn in `color`. */
export function MicIcon({ color }: { color: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.capsule, { borderColor: color }]} />
      <View style={[styles.cradle, { borderColor: color }]} />
      <View style={[styles.stem, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 14, height: 18, alignItems: 'center' },
  capsule: { width: 8, height: 11, borderWidth: 1.5, borderRadius: 4 },
  cradle: { position: 'absolute', top: 5, width: 13, height: 9, borderWidth: 1.5, borderTopWidth: 0, borderBottomLeftRadius: 7, borderBottomRightRadius: 7 },
  stem: { position: 'absolute', bottom: 0, width: 1.5, height: 4 },
});
