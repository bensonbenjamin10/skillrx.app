import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';

interface Props {
  labels: ReadonlyArray<{ id: string; text: string }>;
  shown: (id: string) => boolean;
  onReveal: (id: string) => void;
}

/** The labels as rows under the picture: named, or "Tap to reveal" on a dashed row while the doctor tests themselves. */
export function LabelLegend({ labels, shown, onReveal }: Props) {
  const t = useReaderTheme();
  return (
    <View style={styles.list}>
      {labels.map((l, i) => {
        const open = shown(l.id);
        const badge = (
          <View style={[styles.badge, { backgroundColor: t.meter }]}>
            <Text style={[styles.n, { color: t.ink }]}>{i + 1}</Text>
          </View>
        );
        return open ? (
          <View key={l.id} style={[styles.row, { borderColor: t.control, backgroundColor: t.surface }]}>
            {badge}
            <Text style={[styles.text, { color: t.ink }]}>{l.text}</Text>
          </View>
        ) : (
          <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={`Reveal label ${i + 1}`} onPress={() => onReveal(l.id)} style={[styles.row, styles.hidden, { borderColor: t.muted, backgroundColor: t.surface }]}>
            {badge}
            <Text style={[styles.text, { color: t.muted }]}>Tap to reveal</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6 },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, borderWidth: 1, borderRadius: radius.md - 2 },
  hidden: { borderStyle: 'dashed' },
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, paddingVertical: 10 },
});
