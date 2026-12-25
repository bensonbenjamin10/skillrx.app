import { color, font, type } from '@skillrx/tokens';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { type Filter, FILTERS } from '../words';

/** All, Guidelines, Trials, Approvals, India, and Saved once something is. They scroll sideways to the window's edges. */
export function FilterChips({ on, saved, onPick, bleed }: { on: Filter; saved: boolean; onPick: (f: Filter) => void; bleed: number }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.strip, { marginHorizontal: -bleed }]} contentContainerStyle={[styles.chips, { paddingHorizontal: bleed }]}>
      {FILTERS.filter((f) => f.id !== 'saved' || saved || on === 'saved').map((f) => {
        const here = f.id === on;
        return (
          <Pressable key={f.id} accessibilityRole="button" accessibilityState={{ selected: here }} aria-pressed={here} onPress={() => onPick(f.id)} style={({ pressed }) => [styles.chip, here && styles.here, pressed && styles.pressed]}>
            <Text style={[styles.text, here && styles.hereText]}>{f.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { flexGrow: 0 },
  chips: { gap: 8 },
  chip: { height: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, justifyContent: 'center' },
  here: { backgroundColor: color.ink, borderColor: color.ink },
  pressed: { opacity: 0.8 },
  text: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  hereText: { color: color.onAccent },
});
