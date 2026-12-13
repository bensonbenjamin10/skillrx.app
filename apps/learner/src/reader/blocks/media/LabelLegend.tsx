import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';

interface Props {
  labels: ReadonlyArray<{ id: string; text: string }>;
  shown: (id: string) => boolean;
  onReveal: (id: string) => void;
  /** The label Rx is showing: its row wears Rx's tint and line, and its number Rx's teal. */
  lit?: string | null;
  /** The labels the doctor has kept (board KeepLook): each row's number takes the doctor's yellow. */
  kept?: ReadonlySet<string>;
}

/** The labels as rows under the picture: named, or "Tap to reveal" on a dashed row while the doctor tests themselves. */
export function LabelLegend({ labels, shown, onReveal, lit, kept }: Props) {
  const t = useReaderTheme();
  return (
    <View style={styles.list}>
      {labels.map((l, i) => {
        const open = shown(l.id);
        const on = lit === l.id;
        const mine = !!kept?.has(l.id);
        const badge = (
          <View style={[styles.badge, { backgroundColor: on ? t.teal : t.meter }, mine && [styles.kept, { backgroundColor: t.keptTab, borderColor: t.keptEdge }]]}>
            <Text style={[styles.n, { color: mine ? t.onKept : on ? t.onAccent : t.ink }]}>{i + 1}</Text>
          </View>
        );
        // One pressable per row whether named or not, so revealing keeps the keyboard's focus on the row.
        return (
          <Pressable
            key={l.id}
            accessibilityRole="button"
            accessibilityLabel={open ? `Label ${i + 1}, ${l.text}${on ? '. Rx is showing you this one.' : ''}${mine ? '. Kept' : ''}` : `Reveal label ${i + 1}`}
            accessibilityState={{ disabled: open }}
            disabled={open}
            onPress={() => onReveal(l.id)}
            style={[styles.row, !open && styles.hidden, { borderColor: open ? t.control : t.muted, backgroundColor: t.surface }, on && { borderColor: t.teal, backgroundColor: t.tealTint }, on && styles.lit]}
          >
            {badge}
            <Text style={[styles.text, { color: open ? t.ink : t.muted }, on && styles.litText]}>{open ? l.text : REVEAL}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The web's words for a pointer (boards "…, web"); touch says tap. */
const REVEAL = Platform.OS === 'web' ? 'Reveal' : 'Tap to reveal';

const styles = StyleSheet.create({
  list: { gap: 6 },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, borderWidth: 1, borderRadius: radius.md - 2 },
  hidden: { borderStyle: 'dashed' },
  // The thicker line takes its half point from the padding, so the row's words do not move when Rx lights it.
  lit: { borderWidth: 1.5, paddingHorizontal: 7.5 },
  litText: { fontFamily: font.uiSemibold },
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  kept: { borderWidth: 1 },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, paddingVertical: 10 },
});
