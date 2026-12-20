import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { ClockGlyph } from '../../meter/ClockGlyph';

/**
 * A note row's chip at the daily limit (board Main, rule 2): a grey pill with a clock and the reset time ("4 am", the
 * doctor's local time), in place of the chevron. Never amber. The row's label says it in words.
 */
export function ResetChip({ label }: { label: string }) {
  return (
    <View style={styles.chip} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <ClockGlyph color={color.muted} />
      <Text style={styles.text} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.xs, paddingHorizontal: space.sm, borderRadius: radius.pill, backgroundColor: color.meterTint },
  text: { fontFamily: font.uiMedium, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
});
