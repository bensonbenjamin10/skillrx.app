import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/** A key's name in a small outlined cap ("1", "Space", "Enter") beside the action it does. Hidden from screen readers. */
export function KeyCap({ k, tint }: { k: string; tint: string }) {
  return (
    <View style={[styles.cap, { borderColor: tint }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.key, { color: tint }]}>{k}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cap: { minWidth: 20, paddingHorizontal: 5, borderWidth: 1, borderRadius: radius.xs - 2, alignItems: 'center', opacity: 0.85 },
  key: { fontFamily: font.uiMedium, fontSize: type.small.size, lineHeight: type.small.line },
});
