import { color, font, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** What she saved, one tap from the Library's head (board Main): a ribbon and "Saved". */
export function SavedLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel="Saved" accessibilityHint="Your saved sections and questions" onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <View style={styles.ribbon} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.notch} />
      </View>
      <Text style={styles.text}>Saved</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  pressed: { opacity: 0.7 },
  // A ribbon drawn without an icon font: an open-footed box, closed by a turned corner.
  ribbon: { width: 12, height: 16, borderWidth: 1.7, borderBottomWidth: 0, borderTopLeftRadius: 2, borderTopRightRadius: 2, borderColor: color.ink, overflow: 'hidden' },
  notch: { position: 'absolute', left: 0.4, bottom: -4.6, width: 7.8, height: 7.8, borderTopWidth: 1.7, borderLeftWidth: 1.7, borderColor: color.ink, transform: [{ rotate: '45deg' }] },
  text: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
