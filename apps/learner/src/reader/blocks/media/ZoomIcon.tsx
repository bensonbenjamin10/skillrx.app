import { StyleSheet, View } from 'react-native';

/** "Expand" drawn as shapes (the app has no icon font): four corner brackets in a 16-point box. Decorative. */
export function ZoomIcon({ tint }: { tint: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.corner, styles.tl, { borderColor: tint }]} />
      <View style={[styles.corner, styles.tr, { borderColor: tint }]} />
      <View style={[styles.corner, styles.bl, { borderColor: tint }]} />
      <View style={[styles.corner, styles.br, { borderColor: tint }]} />
    </View>
  );
}

const W = 2;
const styles = StyleSheet.create({
  box: { width: 16, height: 16 },
  corner: { position: 'absolute', width: 6, height: 6 },
  tl: { left: 1, top: 1, borderLeftWidth: W, borderTopWidth: W },
  tr: { right: 1, top: 1, borderRightWidth: W, borderTopWidth: W },
  bl: { left: 1, bottom: 1, borderLeftWidth: W, borderBottomWidth: W },
  br: { right: 1, bottom: 1, borderRightWidth: W, borderBottomWidth: W },
});
