import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * One row of a list sheet (Me): a label, an optional quieter line, a chevron; `destructive` is red with no chevron. A
 * screen reader hears the label and the line once, as the row's name; the chevron is drawing only. `teal`: the line is
 * in teal text (Me's "Your plan", board MePlan).
 */
export function MenuRow({ label, detail, destructive, teal, onPress }: { label: string; detail?: string | null; destructive?: boolean; teal?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={detail ? `${label}, ${detail}` : label} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.words}>
        <Text style={[styles.label, destructive && styles.danger]}>{label}</Text>
        {detail ? <Text style={[styles.detail, teal && styles.teal]}>{detail}</Text> : null}
      </View>
      {destructive ? null : <Text style={styles.chevron} aria-hidden accessibilityElementsHidden importantForAccessibility="no">›</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget + 12, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  label: { fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  danger: { color: color.danger },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  teal: { color: color.tealText },
  chevron: { fontFamily: font.ui, fontSize: type.title.size, color: color.muted },
});
