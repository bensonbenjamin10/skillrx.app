import { StyleSheet, View } from 'react-native';

/** A picture drawn as shapes: a rounded frame with a hill line, 18 points. Decorative; the text beside it says it. */
export function PictureIcon({ tint }: { tint: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.frame, { borderColor: tint }]}>
        <View style={[styles.hill, { borderColor: tint }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 16, height: 12, borderWidth: 1.6, borderRadius: 2, overflow: 'hidden' },
  hill: { position: 'absolute', left: 2, bottom: -5, width: 9, height: 9, borderWidth: 1.6, transform: [{ rotate: '45deg' }] },
});
