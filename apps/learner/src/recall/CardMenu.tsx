import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import type { RecallLayout } from '@skillrx/ui';
import type { ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusWhen } from './focus';

interface Props {
  open: boolean;
  /** Where it opens, from the layout seam: under the top bar, at the ⋯ (`RecallLayout.menu`). */
  place: RecallLayout['menu'];
  onAside: () => void;
  onReport: () => void;
  onClose: () => void;
}

const ITEMS = [
  { id: 'aside', label: 'Set this card aside', line: "It won't come back in recall." },
  { id: 'report', label: 'Report this card', line: 'Something in it looks wrong.' },
] as const;

/**
 * The card's ⋯ menu (boards "Recall", "Recall, tablet", "Recall, web", revision 2): set the card aside (it leaves today's
 * recall and never comes back until taken back) or report it. A modal under the ⋯: focus moves to its first item, a
 * screen reader stays inside it, and Escape, Back or a tap outside closes it.
 */
export function CardMenu({ open, place, onAside, onReport, onClose }: Props) {
  const { top } = useSafeAreaInsets();
  const first = useFocusWhen<ComponentRef<typeof Pressable>>(open);
  const pick = (id: (typeof ITEMS)[number]['id']) => {
    onClose();
    if (id === 'aside') onAside();
    else onReport();
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      {/* A tap outside closes it; not a stop for the keyboard (Escape closes it). */}
      <Pressable accessibilityLabel="Close the card options" focusable={false} onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal accessibilityRole="menu" accessibilityLabel="Card options" style={[styles.menu, { top: top + place.top, right: place.right, width: place.width }]}>
        {ITEMS.map((i, n) => (
          <Pressable key={i.id} ref={n === 0 ? first : undefined} accessibilityRole="menuitem" accessibilityHint={i.line} onPress={() => pick(i.id)} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            <Text style={styles.label}>{i.label}</Text>
            <Text style={styles.line}>{i.line}</Text>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  menu: { position: 'absolute', backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, paddingVertical: space.xs, shadowColor: color.ink, shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  item: { minHeight: touchTarget + space.md, justifyContent: 'center', paddingHorizontal: space.lg, paddingVertical: space.sm, gap: 2 },
  pressed: { backgroundColor: color.frame },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
