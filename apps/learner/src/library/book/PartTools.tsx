import { color, touchTarget } from '@skillrx/tokens';
import { forwardRef, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

/**
 * The part's tools (boards PartPhone, PartPhoneShort): Find in this part, where the part has its own (`onFind`), and
 * Sections, each a bare mark in a 44-point target. Drawn without an icon font.
 */
export const PartTools = forwardRef<ComponentRef<typeof View>, { findRef?: Ref<ComponentRef<typeof View>>; onFind?: () => void; onSections: () => void; sections: boolean }>(function PartTools({ findRef, onFind, onSections, sections }, ref) {
  return (
    <View style={styles.row}>
      {onFind ? <Pressable ref={findRef} accessibilityRole="button" accessibilityLabel="Find in this part" onPress={onFind} style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
        <View style={styles.glass} aria-hidden>
          <View style={styles.lens} />
          <View style={styles.handle} />
        </View>
      </Pressable> : null}
      <Pressable ref={ref} accessibilityRole="button" accessibilityLabel={sections ? 'Sections' : 'Parts'} onPress={onSections} style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
        <View style={styles.list} aria-hidden>
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.listRow}>
              <View style={styles.dot} />
              <View style={styles.bar} />
            </View>
          ))}
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  round: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  glass: { width: 18, height: 18 },
  lens: { position: 'absolute', left: 1, top: 1, width: 12, height: 12, borderRadius: 6, borderWidth: 1.8, borderColor: color.ink },
  handle: { position: 'absolute', left: 11, top: 12, width: 6, height: 1.8, backgroundColor: color.ink, transform: [{ rotate: '45deg' }] },
  list: { gap: 3 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: color.ink },
  bar: { width: 11, height: 1.8, borderRadius: 1, backgroundColor: color.ink },
});
