import { spaceKey } from '@skillrx/ui';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** Notes · Saved at the Library's head (boards LibSaved*, SavedLibrary*): two tabs; the page's URL says which. */
export function LibrarySwitch({ saved, onPick }: { saved: boolean; onPick: (saved: boolean) => void }) {
  const tab = (on: boolean, text: string, pick: boolean) => (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} aria-selected={on} onPress={() => !on && onPick(pick)} {...spaceKey(on ? null : () => onPick(pick))} style={({ pressed }) => [styles.tab, on && styles.on, pressed && !on && styles.pressed]}>
      <Text style={[styles.text, on && styles.onText]}>{text}</Text>
    </Pressable>
  );
  return (
    <View accessibilityRole="tablist" aria-label="Library" style={styles.bar}>
      {tab(!saved, 'Notes', false)}
      {tab(saved, 'Saved', true)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', padding: space.xs, borderRadius: radius.lg, backgroundColor: color.border },
  tab: { minHeight: 44, minWidth: 80, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  on: { backgroundColor: color.surface, shadowColor: color.ink, shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  pressed: { opacity: 0.7 },
  text: { fontFamily: font.uiMedium, fontSize: type.label.size, color: color.textSecondary },
  onText: { fontFamily: font.uiSemibold, color: color.ink },
});
