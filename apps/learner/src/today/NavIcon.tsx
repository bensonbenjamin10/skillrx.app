import { StyleSheet, View } from 'react-native';

/**
 * The navigation glyphs the app has so far, drawn as shapes (the boards' line icons): Today a sun, Library three books on a
 * shelf (the last one leaning), Me a person, Search a magnifier. Decorative: the label beside
 * them carries the meaning.
 */
export function NavIcon({ kind, tint, bg, bold = false }: { kind: 'today' | 'library' | 'me' | 'search'; tint: string; bg: string; bold?: boolean }) {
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
  if (kind === 'library')
    return (
      <View style={[styles.box, styles.shelf]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.book, { borderColor: tint, borderWidth: w }]} />
        <View style={[styles.book, { borderColor: tint, borderWidth: w }]} />
        <View style={[styles.book, styles.leaning, { borderColor: tint, borderWidth: w }]} />
      </View>
    );
  if (kind === 'search')
    return (
      <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.lens, { borderColor: tint, borderWidth: w }]} />
        <View style={[styles.handle, { backgroundColor: tint, height: w }]} />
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
  shelf: { flexDirection: 'row', alignItems: 'flex-end', gap: 1, paddingBottom: 2 },
  book: { width: 5, height: 16, borderRadius: 1.5 },
  leaning: { height: 15, marginLeft: 2, transform: [{ rotate: '-14deg' }] },
  lens: { position: 'absolute', top: 2, left: 2, width: 14, height: 14, borderRadius: 7 },
  handle: { position: 'absolute', width: 7, borderRadius: 1, top: 16, left: 13.5, transform: [{ rotate: '45deg' }] },
  head: { position: 'absolute', top: 2, width: 9, height: 9, borderRadius: 5, borderWidth: 1.8 },
  body: { position: 'absolute', bottom: 1, width: 16, height: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 1.8, borderBottomWidth: 0 },
});
