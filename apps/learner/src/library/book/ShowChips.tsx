import { spaceKey } from '@skillrx/ui';
import type { LibraryCounts } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { chipCounts, type Show, type ShowPick } from './show';

const PICKS: { pick: ShowPick; label: string; count: 'all' | 'toRead' | 'read' }[] = [
  { pick: 'all', label: 'All', count: 'all' },
  { pick: 'toRead', label: 'To read', count: 'toRead' },
  { pick: 'read', label: 'Read', count: 'read' },
];

/**
 * Show: All · To read · Read, then a rule and High yield (boards LibHome*, LibPart*, rule 6). The three are a radio
 * group and High yield a switch (rule 9). Counts on tablet and web (`counts`); none on a phone, so the four fit.
 */
export function ShowChips({ show, onShow, counts }: { show: Show; onShow: (s: Show) => void; counts?: LibraryCounts }) {
  const n = counts ? chipCounts(counts) : null;
  return (
    <View style={styles.row}>
      <View accessibilityRole="radiogroup" aria-label="Show" style={styles.group}>
        {PICKS.map((p) => {
          const on = show.pick === p.pick;
          return (
            <Pressable
              key={p.pick}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              aria-checked={on}
              accessibilityLabel={n ? `${p.label}, ${n[p.count]}` : p.label}
              onPress={() => onShow({ ...show, pick: p.pick })}
              {...spaceKey(() => onShow({ ...show, pick: p.pick }))}
              style={({ pressed }) => [styles.chip, on && styles.on, pressed && styles.pressed]}
            >
              <Text style={[styles.text, on && styles.onText]}>
                {p.label}
                {n ? <Text style={[styles.count, on && styles.onText]}>{`  ${n[p.count]}`}</Text> : null}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.rule} />
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: show.hy }}
        aria-checked={show.hy}
        accessibilityLabel={n ? `High yield, ${n.highYield}` : 'High yield'}
        onPress={() => onShow({ ...show, hy: !show.hy })}
        {...spaceKey(() => onShow({ ...show, hy: !show.hy }))}
        style={({ pressed }) => [styles.chip, show.hy && styles.hy, pressed && styles.pressed]}
      >
        <Text style={[styles.text, show.hy && styles.hyText]}>
          {show.hy ? '✓ ' : '+ '}High yield
          {n ? <Text style={[styles.count, show.hy && styles.hyText]}>{`  ${n.highYield}`}</Text> : null}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  group: { flexDirection: 'row', gap: space.sm },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  on: { backgroundColor: color.ink, borderColor: color.ink },
  hy: { backgroundColor: color.tealTint, borderColor: color.teal },
  pressed: { opacity: 0.7 },
  text: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  onText: { color: color.surface },
  hyText: { color: color.tealText, fontFamily: font.uiSemibold },
  count: { fontFamily: font.ui, color: color.muted },
  rule: { width: 1, height: 24, backgroundColor: color.border },
});
