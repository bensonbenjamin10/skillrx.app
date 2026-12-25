import type { UpdateBlock } from '@skillrx/contracts';
import { drawing, font, radius, readerTheme, type, updateType } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useGrow } from './useGrow';
import { useSeen } from './useSeen';

const t = readerTheme.paper;
const TONE = { new: drawing.teal, old: drawing.grey, harm: drawing.crimson } as const;

/** Bars drawn from their numbers, all to one scale, growing as they come into view. */
export function ChartFigure({ block }: { block: Extract<UpdateBlock, { type: 'chart' }> }) {
  const { box, seen } = useSeen();
  const k = useGrow(seen);
  const most = Math.max(...block.bars.map((b) => b.value));
  return (
    <View ref={box} style={styles.card}>
      <Text style={styles.title}>{block.title}</Text>
      <Text style={styles.unit}>{block.unit}</Text>
      {block.bars.map((b, i) => (
        <View key={i}>
          {b.group && b.group !== block.bars[i - 1]?.group ? <Text style={styles.group}>{b.group}</Text> : null}
          <View accessible accessibilityLabel={`${b.group ? `${b.group}, ` : ''}${b.label}: ${b.shown}`} style={styles.row}>
            <Text style={styles.label}>{b.label}</Text>
            <View style={styles.lane}>
              {/* The number stands beside its bar, so a small bar is as small as it is. */}
              <View style={[styles.bar, { backgroundColor: TONE[b.tone], width: `${(b.value / most) * 72 * k}%` }]} />
              <Text style={styles.shown}>{b.shown}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const small = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  card: { backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: radius.card, padding: 16, gap: 6 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: t.ink },
  unit: { fontFamily: font.ui, ...small, color: t.muted },
  group: { marginTop: 8, marginBottom: 2, fontFamily: font.uiSemibold, ...small, color: t.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 },
  label: { width: '29%', fontFamily: font.ui, ...small, color: t.secondary },
  lane: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bar: { height: 26, borderRadius: 7 },
  shown: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink },
});
