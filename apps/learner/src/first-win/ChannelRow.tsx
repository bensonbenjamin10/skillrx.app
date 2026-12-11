import { color, font, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** One way to be reminded, as a checkbox row (board "First win"). */
export function ChannelRow({ label, hint, checked, onToggle }: { label: string; hint?: string; checked: boolean; onToggle: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onToggle} style={[styles.row, hint ? styles.tall : null]}>
      <View style={[styles.box, checked && styles.boxOn]}>{checked ? <Text style={styles.tick}>✓</Text> : null}</View>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 12, paddingVertical: space.sm, paddingHorizontal: 14 },
  tall: { minHeight: 56 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: color.control, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: color.teal, borderColor: color.teal },
  tick: { fontFamily: font.ui, fontSize: type.label.size, color: color.onAccent },
  text: { flex: 1 },
  label: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  hint: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
