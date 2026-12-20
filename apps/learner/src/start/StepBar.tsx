import { color, font, numerals, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

export const START_STEPS = 3;

/** Three bars and "Step N of 3" (boards OP1-OP16): the opening's one progress mark at every size. */
export function StepBar({ step }: { step: number }) {
  return (
    <View style={styles.row} accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${START_STEPS}`} aria-valuenow={step} aria-valuemin={1} aria-valuemax={START_STEPS}>
      {Array.from({ length: START_STEPS }, (_, i) => (
        <View key={i} style={[styles.bar, i < step && styles.on]} />
      ))}
      <Text style={styles.count}>
        Step <Text style={styles.strong}>{step}</Text> of <Text style={styles.strong}>{START_STEPS}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  bar: { flex: 1, height: 4, borderRadius: radius.sm, backgroundColor: color.line },
  on: { backgroundColor: color.teal },
  count: { marginLeft: space.sm, fontFamily: font.ui, fontSize: type.small.size, color: color.muted, ...numerals },
  strong: { fontFamily: font.uiSemibold, color: color.ink },
});
