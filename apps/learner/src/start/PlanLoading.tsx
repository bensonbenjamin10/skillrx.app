import { color, radius, space } from '@skillrx/tokens';
import { Skeleton } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { font, type } from '@skillrx/tokens';

/** Her plan while it is made (OP18, "Plan loading"): the plan's own shapes on the ink card, never a spinner. */
export function PlanLoading() {
  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>Your plan</Text>
      <Skeleton
        tint={color.sessionChip}
        label="Making your plan"
        bones={[{ h: 48, w: '40%' }, { h: 14, w: '70%' }, { h: 14, w: '55%' }, { h: 72, r: radius.md }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.ink, borderRadius: radius.xxl, padding: space.xl, gap: space.md },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.asideActive },
});
