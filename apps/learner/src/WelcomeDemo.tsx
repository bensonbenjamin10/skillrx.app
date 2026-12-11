import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/** The Welcome board's sample: a pearl from a note and the quick check placed after it (approved 10 Dec 2026). */
export function WelcomeDemo() {
  return (
    <View style={styles.card} accessibilityLabel="Sample from a Harrison's note">
      <Text style={styles.source}>From a Harrison's note · Fever of unknown origin</Text>
      <View style={styles.pearl}>
        <Text style={styles.pearlLabel}>Pearl</Text>
        <Text style={styles.pearlText}>Fever spikes + salmon rash + ferritin in the thousands: think adult Still's.</Text>
      </View>
      <View style={styles.check}>
        <Text style={styles.checkStem}>Quick check, a few blocks later: salmon rash, ferritin 8,000?</Text>
        <View style={styles.options}>
          <Text style={styles.option}>A. Lymphoma</Text>
          <Text style={styles.option}>B. Adult Still's</Text>
        </View>
        <Text style={styles.hint}>Answer, then see why your pick felt right</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.page, borderColor: color.pageBorder, borderWidth: 1, borderRadius: radius.xl, padding: space.lg, gap: space.md },
  source: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  pearl: { borderLeftWidth: 3, borderLeftColor: color.teal, paddingLeft: space.md, gap: 2 },
  pearlLabel: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
  pearlText: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  check: { backgroundColor: color.surface, borderRadius: radius.md, borderColor: color.border, borderWidth: 1, padding: space.md, gap: space.sm },
  checkStem: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  options: { flexDirection: 'row', gap: space.sm },
  option: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, color: color.ink, borderColor: color.control, borderWidth: 1, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, overflow: 'hidden' },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
