import { font, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import type { AlsoChip, AlsoGroup } from './alsoIn';

/** Two grey chips while "Also in" is on its way (board LinkStates, "still loading"), under a grey bar for its label. */
const SKELETON = [104, 140];

/**
 * The peek's "Also in" (board LinkStates "In other notes too", plan v2 C3): under "Taught in", a label and one chip per
 * place, 44 high, wrapping. A chip in this note goes to that section; one in another note opens it there, with the way
 * back. "+2" shows the rest in place. `groups` null: still loading.
 */
export function AlsoIn({ groups, onChip, onMore }: { groups: AlsoGroup[] | null; onChip: (c: AlsoChip) => void; onMore: () => void }) {
  const t = useReaderTheme();
  if (!groups) {
    return (
      <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.group}>
        <View style={[styles.barSkel, { backgroundColor: t.meter }]} />
        <View style={styles.chips}>
          {SKELETON.map((w) => <View key={w} style={[styles.chipSkel, { width: w, backgroundColor: t.meter }]} />)}
        </View>
      </View>
    );
  }
  return (
    <>
      {groups.map((g) => (
        <View key={g.label} style={styles.group}>
          <Text style={[styles.label, { color: t.muted }]}>{g.label}</Text>
          <View style={styles.chips}>
            {g.chips.map((c) => (
              <Pressable
                key={c.key}
                accessibilityRole="button"
                accessibilityLabel={c.place.topic ? `Open ${c.label}` : `Go to ${c.label}, in this note`}
                onPress={() => onChip(c)}
                style={({ pressed }) => [styles.chip, { borderColor: t.control, backgroundColor: pressed ? t.panel : t.sheet }]}
              >
                <Text numberOfLines={1} style={[styles.chipText, { color: t.ink }]}>{c.label}</Text>
              </Pressable>
            ))}
            {g.more ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Show ${g.more} more`}
                onPress={onMore}
                style={({ pressed }) => [styles.chip, { borderColor: t.control, backgroundColor: pressed ? t.panel : t.sheet }]}
              >
                <Text style={[styles.chipText, { color: t.ink }]}>{`+${g.more}`}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, maxWidth: '100%', paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  barSkel: { width: 120, height: 12, marginVertical: 3, borderRadius: 6 },
  chipSkel: { height: 44, borderRadius: 22 },
});
