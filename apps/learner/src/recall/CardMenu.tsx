import { color, font, radius, space, touchTarget } from '@skillrx/tokens';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  open: boolean;
  /** Wide windows have the taller top bar; the menu opens under the ⋯ either way. */
  wide: boolean;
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
 * recall and never comes back until taken back) or report it. A modal under the ⋯: a screen reader stays inside it,
 * and Escape, Back or a tap outside closes it.
 */
export function CardMenu({ open, wide, onAside, onReport, onClose }: Props) {
  const { top } = useSafeAreaInsets();
  const pick = (id: (typeof ITEMS)[number]['id']) => {
    onClose();
    if (id === 'aside') onAside();
    else onReport();
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close the card options" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal accessibilityRole="menu" accessibilityLabel="Card options" style={[styles.menu, wide ? styles.menuWide : styles.menuPhone, { top: top + (wide ? 60 : 50) }]}>
        {ITEMS.map((i) => (
          <Pressable key={i.id} accessibilityRole="menuitem" accessibilityHint={i.line} onPress={() => pick(i.id)} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            <Text style={styles.label}>{i.label}</Text>
            <Text style={styles.line}>{i.line}</Text>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  menu: { position: 'absolute', width: 260, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, paddingVertical: space.xs, shadowColor: color.ink, shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  menuPhone: { right: 8 },
  menuWide: { right: 24 },
  item: { minHeight: touchTarget + space.md, justifyContent: 'center', paddingHorizontal: space.lg, paddingVertical: space.sm, gap: 2 },
  pressed: { backgroundColor: color.frame },
  label: { fontFamily: font.uiSemibold, fontSize: 15, color: color.ink },
  line: { fontFamily: font.ui, fontSize: 13, color: color.muted },
});
