import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * "‹ Library" at the top of a part's page (boards LibPart*), in every state, so a part that failed is never a dead end.
 * "‹ All parts" in the compact head on two panes, where the part's own row says so too.
 */
export function BackToLibrary({ onPress, allParts }: { onPress: () => void; allParts?: boolean }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={allParts ? 'All parts' : 'Back to the Library'} onPress={onPress} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
      <View style={styles.caret} />
      <Text style={styles.text}>{allParts ? 'All parts' : 'Library'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: space.sm, marginLeft: -space.xs, paddingHorizontal: space.xs },
  pressed: { opacity: 0.7 },
  caret: { width: 9, height: 9, marginLeft: 4, borderLeftWidth: 1.8, borderBottomWidth: 1.8, borderColor: color.tealText, transform: [{ rotate: '45deg' }] },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText },
});
