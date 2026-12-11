import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

/**
 * One way to be reminded, as a row with a switch (board "First win"): the whole row toggles it, and the switch is a
 * full-size control rather than a 20-point box. The switch itself takes no touches, so one tap toggles once.
 */
export function ChannelRow({ label, hint, checked, onToggle }: { label: string; hint?: string; checked: boolean; onToggle: () => void }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked }} onPress={onToggle} style={[styles.row, hint ? styles.tall : null]}>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Switch
          value={checked}
          trackColor={{ false: color.control, true: color.teal }}
          thumbColor={color.surface}
          // RN-Web draws its own thumb colour when on; keep it white like the native one.
          {...({ activeThumbColor: color.surface } as object)}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: 14 },
  tall: { minHeight: 60 },
  text: { flex: 1 },
  label: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  hint: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
