import { StyleSheet, View } from 'react-native';

/**
 * The two navigation glyphs the app has so far, drawn as shapes (the boards' line icons): Today a sun, Me a person.
 * Decorative: the label beside them carries the meaning.
 */
export function NavIcon({ kind, tint, bg, bold = false }: { kind: 'today' | 'me'; tint: string; bg: string; bold?: boolean }) {
  // The current tab's glyph is drawn heavier, so it does not rely on colour alone (ADR-0013).
  const w = bold ? 2.4 : 1.8;
  if (kind === 'today')
    return (
      <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[0, 45, 90, 135].map((deg) => (
          <View key={deg} style={[styles.ray, { backgroundColor: tint, height: w, transform: [{ rotate: `${deg}deg` }] }]} />
        ))}
        <View style={[styles.sunFill, { borderColor: tint, backgroundColor: bg, borderWidth: w }]} />
      </View>
    );
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.head, { borderColor: tint, borderWidth: w }]} />
      <View style={[styles.body, { borderColor: tint, borderWidth: w, borderBottomWidth: 0 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  ray: { position: 'absolute', width: 20, height: 1.8, borderRadius: 1 },
  sunFill: { position: 'absolute', width: 12, height: 12, borderRadius: 6, borderWidth: 1.8 },
  head: { position: 'absolute', top: 2, width: 9, height: 9, borderRadius: 5, borderWidth: 1.8 },
  body: { position: 'absolute', bottom: 1, width: 16, height: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 1.8, borderBottomWidth: 0 },
});
