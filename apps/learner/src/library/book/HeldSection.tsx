import { color, space } from '@skillrx/tokens';
import { useAppLayout } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import type { PartItem } from './part';
import { SectionHead } from './SectionHead';

/**
 * The apps' sticky section head (rule 2): the head of the section under the top of the view, held there over the list,
 * under the compact head (one column) or at the top of the list's column (two columns, `top` from the page's head).
 * The web holds the list's own heads instead (`position: sticky`).
 */
export function HeldSection({ items, number, top, two }: { items: PartItem[]; number: number | null; top: number; two: boolean }) {
  const l = useAppLayout();
  const sec = items.find((i): i is Extract<PartItem, { kind: 'section' }> => i.kind === 'section' && i.number === number);
  if (!sec) return null;
  return (
    <View pointerEvents="none" style={[styles.room, { top, paddingHorizontal: l.gutter }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ width: l.contentWidth }}>
        <View style={[styles.held, two ? { width: (l.contentWidth - space.xxl) / 2 } : null]}>
          <SectionHead number={sec.number} title={sec.title} line={sec.line} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  held: { backgroundColor: color.frame, borderBottomWidth: 1, borderBottomColor: color.border },
});
