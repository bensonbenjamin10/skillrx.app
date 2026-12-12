import { color, font, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';
import { ChevronDown } from './ChevronDown';

/**
 * The stage the path is planned for ("Resident ▾"), the one door to the switch of stage or goal (R1-10), in the header
 * of Today and of the Path.
 */
export function StageChip({ segment, onPress }: { segment: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Switch stage or goal. Planned for: ${segment}`} onPress={onPress} style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
      <Text style={styles.text}>{segment}</Text>
      <ChevronDown tint={color.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingLeft: space.md, paddingRight: 10, borderRadius: 22, borderWidth: 1, borderColor: color.control, backgroundColor: color.surface },
  pressed: { opacity: 0.8 },
  text: { fontFamily: font.ui, fontSize: type.caption.size, color: color.ink },
});
