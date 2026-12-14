import { font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * "Back to the reading line" (board ListenStates2, "You scrolled away from the reading line"): the voice carries on,
 * the page stops following until the doctor taps this, in the reader's one pill slot. The arrow points to the line.
 */
export function BackToLinePill({ up, onPress }: { up: boolean; onPress: () => void }) {
  const t = useReaderTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? t.ink : t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow }]}
    >
      <Text style={[styles.text, { color: t.onFloat }]}>{`${up ? '↑' : '↓'}  Back to the reading line`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { minHeight: 44, paddingHorizontal: space.lg, borderWidth: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
