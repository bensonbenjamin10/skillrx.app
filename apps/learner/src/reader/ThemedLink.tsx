import { font, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from './theme';

/** A teal line of words that does something, in the note's own colours. `strong`: beside a filled button, set as large as it. */
export function ThemedLink({ label, strong, onPress }: { label: string; strong?: boolean; onPress: () => void }) {
  const t = useReaderTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={[styles.text, strong && styles.strong, { color: t.tealText }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  pressed: { opacity: 0.6 },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  strong: { fontSize: type.body.size, lineHeight: type.body.line },
});
