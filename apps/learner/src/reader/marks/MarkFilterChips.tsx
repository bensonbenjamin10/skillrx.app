import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { MARK_FILTERS, type MarkFilter } from './filter';

/**
 * My marks' chips (board PenAcrossApp, "My marks: every stroke, findable"; R1-173, behind the pen's switch): All, Ink,
 * Highlights, Notes, one chosen, a radio group. The chosen chip is teal on its tint; the others a quiet grey pill.
 */
export function MarkFilterChips({ on, onPick }: { on: MarkFilter; onPick: (f: MarkFilter) => void }) {
  const t = useReaderTheme();
  return (
    <View accessibilityRole="radiogroup" aria-label="Show" style={styles.row}>
      {MARK_FILTERS.map((f) => {
        const chosen = f.id === on;
        const pick = () => onPick(f.id);
        return (
          <Pressable
            key={f.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen }}
            aria-checked={chosen}
            onPress={pick}
            {...spaceKey(pick)}
            hitSlop={{ top: 6, bottom: 6 }}
            style={({ pressed }) => [styles.chip, { backgroundColor: chosen ? t.tealTint : t.meter }, pressed && styles.pressed]}
          >
            <Text style={[styles.text, { color: chosen ? t.tealText : t.secondary }, chosen && styles.chosen]}>{f.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  // 32 tall, its touch 44 with the slop above and below (the board's chips are small pills over the list); at least 44
  // wide, so the narrowest ("All") is a full touch target too (review L4).
  chip: { minHeight: touchTarget - 12, minWidth: touchTarget, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill },
  pressed: { opacity: 0.7 },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  chosen: { fontFamily: font.uiSemibold },
});
