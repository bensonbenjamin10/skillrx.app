import { color, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, View } from 'react-native';

/** "‹" at the top of a part or a note (boards PartPhone, ReaderPhone), in every state, so one that failed is never a dead end. */
export function BackChevron({ onPress, label = 'Back to the Library', tint = color.ink }: { onPress: () => void; label?: string; tint?: string }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
      <View style={[styles.caret, { borderColor: tint }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  caret: { width: 11, height: 11, marginLeft: 5, borderLeftWidth: 1.9, borderBottomWidth: 1.9, transform: [{ rotate: '45deg' }] },
});
