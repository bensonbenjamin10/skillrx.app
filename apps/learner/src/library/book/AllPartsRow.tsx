import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * A part opened in the left column on two columns (board LibPartTablet): "‹ All parts", a rule, and PART 5 with the
 * part's name on one row, beside its tools.
 */
export function AllPartsRow({ number, title, onBack }: { number: number; title: string; onBack: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="link" accessibilityLabel="All parts" onPress={onBack} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <View style={styles.caret} />
        <Text style={styles.backText}>All parts</Text>
      </Pressable>
      <View style={styles.rule} />
      <Text accessibilityRole="header" aria-level={2} style={styles.title} numberOfLines={1}>
        {number > 0 ? <Text style={styles.eyebrow}>{`PART ${number}  `}</Text> : null}
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  back: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: space.sm, marginLeft: -space.xs, paddingHorizontal: space.xs },
  pressed: { opacity: 0.7 },
  caret: { width: 9, height: 9, marginLeft: 4, borderLeftWidth: 1.8, borderBottomWidth: 1.8, borderColor: color.tealText, transform: [{ rotate: '45deg' }] },
  backText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
  rule: { width: 1, height: 24, backgroundColor: color.border },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  eyebrow: { fontFamily: font.uiSemibold, fontSize: type.small.size, letterSpacing: 0.6, color: color.tealText },
});
