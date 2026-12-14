import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { forwardRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * The part's two tools (boards LibPartPhone, LibPartFilteredPhone): Find in this part (a round magnifier) and Sections
 * (a pill with a list mark; just the mark in the compact head). Drawn without an icon font.
 */
export const PartTools = forwardRef<ComponentRef<typeof View>, { onFind: () => void; onSections: () => void; compact?: boolean; sections: boolean }>(function PartTools({ onFind, onSections, compact, sections }, ref) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel="Find in this part" onPress={onFind} style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
        <View style={styles.glass} aria-hidden>
          <View style={styles.lens} />
          <View style={styles.handle} />
        </View>
      </Pressable>
      <Pressable ref={ref} accessibilityRole="button" accessibilityLabel={sections ? 'Sections' : 'Parts'} onPress={onSections} style={({ pressed }) => [compact ? styles.round : styles.pill, pressed && styles.pressed]}>
        <View style={styles.list} aria-hidden>
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.listRow}>
              <View style={styles.dot} />
              <View style={styles.bar} />
            </View>
          ))}
        </View>
        {compact ? null : <Text style={styles.label}>{sections ? 'Sections' : 'Parts'}</Text>}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  round: { width: touchTarget, height: touchTarget, borderRadius: touchTarget / 2, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  pill: { height: touchTarget, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  pressed: { opacity: 0.7 },
  glass: { width: 18, height: 18 },
  lens: { position: 'absolute', left: 1, top: 1, width: 12, height: 12, borderRadius: 6, borderWidth: 1.8, borderColor: color.ink },
  handle: { position: 'absolute', left: 11, top: 12, width: 6, height: 1.8, backgroundColor: color.ink, transform: [{ rotate: '45deg' }] },
  list: { gap: 3 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: color.ink },
  bar: { width: 11, height: 1.8, borderRadius: 1, backgroundColor: color.ink },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
});
