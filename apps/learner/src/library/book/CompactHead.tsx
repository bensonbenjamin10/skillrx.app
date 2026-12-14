import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import type { ComponentRef, RefObject } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BackToLibrary } from './BackToLibrary';
import { PartTools } from './PartTools';
import { filtered, showLabel, type Show } from './show';
import { COMPACT_HEAD, COMPACT_HEAD_FILTERED } from './usePartJump';

/**
 * The part's head once its own head has scrolled away (boards LibPartFilteredPhone, rule 6): one line with "‹ Library",
 * the part's name and its tools, and, while a filter is on, "Showing" the filter as a chip that clears it, and how many
 * notes it leaves. Two fixed states, switched past a line: never sized from the scroll. On two panes (design pass F1) the
 * same head tops the list's column, with "‹ All parts" and "Sections" with its word, as there is room.
 */
export function CompactHead({ title, show, count, onBack, onFind, onSections, onClear, sections, anchor, two }: { title: string; show: Show; count: number; onBack: () => void; onFind: () => void; onSections: () => void; onClear: () => void; sections: boolean; anchor: RefObject<ComponentRef<typeof View> | null>; two?: boolean }) {
  return (
    // Exactly as tall as the room a held section head leaves for it, so no row shows between them.
    <View style={[styles.bar, { minHeight: filtered(show) ? COMPACT_HEAD_FILTERED : COMPACT_HEAD }]}>
      <View style={styles.row}>
        <BackToLibrary onPress={onBack} allParts={two} />
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <PartTools ref={anchor} compact={!two} sections={sections} onFind={onFind} onSections={onSections} />
      </View>
      {filtered(show) ? (
        <View style={styles.row}>
          <Text style={styles.showing}>Showing</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Showing ${showLabel(show)}. Clear the filter`} onPress={onClear} hitSlop={{ top: 4, bottom: 4 }} style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
            <Text style={styles.chipText}>{`${showLabel(show)}  ✕`}</Text>
          </Pressable>
          <Text style={styles.count}>{`${count} ${count === 1 ? 'note' : 'notes'}`}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space.xs, paddingBottom: space.sm, backgroundColor: color.frame, borderBottomWidth: 1, borderBottomColor: color.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touchTarget },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  showing: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: color.teal, backgroundColor: color.tealTint },
  pressed: { opacity: 0.7 },
  chipText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
  count: { marginLeft: 'auto', fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
