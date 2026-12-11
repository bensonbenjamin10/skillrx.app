import { color, font, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';

/** The doctor's answer in the web conversation; clicking it opens its choices (board "Onboarding (web)"). */
export function AnswerBubble({ text, onPress, open }: { text: string; onPress: () => void; open?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Change this answer"
      accessibilityState={{ expanded: !!open }}
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.bubble, (pressed || hovered || open) && styles.active]}
    >
      <Text style={styles.text}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: color.teal,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
  },
  active: { backgroundColor: color.tealText },
  text: { fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.onAccent },
});
