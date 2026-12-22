import { color, font, radius, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** The Library's one filled button (boards Main, LibraryPhoneScrolled, LibrarySide): 48 tall, or 36 in the folded bar. As wide as its word. */
export function ResumeButton({ label, spoken, onPress, small }: { label: string; spoken: string; onPress: () => void; small?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spoken} onPress={onPress} style={({ pressed }) => [small ? styles.target : null, pressed && styles.pressed]}>
      <View style={[styles.box, small && styles.small]}>
        <Text style={[styles.text, small && styles.smallText]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 48, paddingHorizontal: 26, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: color.teal },
  // The folded bar's button is drawn 36 tall in a 44 target.
  target: { minHeight: touchTarget, justifyContent: 'center' },
  small: { minHeight: 36, paddingHorizontal: 16, borderRadius: radius.md },
  pressed: { opacity: 0.85 },
  text: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.onAccent },
  smallText: { fontSize: type.label.size, lineHeight: type.label.line },
});
