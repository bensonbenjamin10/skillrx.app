import { color, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, View } from 'react-native';

/** "‹" at the top of a part (boards PartPhone, PartPhoneShort), in every state, so a part that failed is never a dead end. */
export function BackChevron({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel="Back to the Library" onPress={onPress} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
      <View style={styles.caret} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  caret: { width: 11, height: 11, marginLeft: 5, borderLeftWidth: 1.9, borderBottomWidth: 1.9, borderColor: color.ink, transform: [{ rotate: '45deg' }] },
});
