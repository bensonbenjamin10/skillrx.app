import type { PathPlan } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { countOf, paceChip } from './view';

/**
 * How far along the plan the doctor is (boards Path*): the topics read of the path's, a bar that says the same, the
 * pace, and Rx's one line on it. A phone puts the pace under the count; wider, the three share a row. Every number and
 * the line are the server's.
 */
export function PathSummary({ plan, phone }: { plan: PathPlan; phone: boolean }) {
  const { count, words } = countOf(plan);
  const pace = paceChip(plan);
  const chip = pace ? (
    <View style={[styles.chip, pace.quiet && styles.chipQuiet]}>
      <Text style={[styles.chipText, pace.quiet && styles.chipTextQuiet]}>{pace.label}</Text>
    </View>
  ) : null;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.words} accessibilityLabel={`${count} ${words}`}>
          <Text style={styles.count}>{count}</Text>
          {`  ${words}`}
        </Text>
        <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel="Topics read" accessibilityValue={{ min: 0, max: 100, now: plan.percent }}>
          <View style={[styles.fill, { width: `${plan.percent}%` }]} />
        </View>
        {phone ? null : chip}
      </View>
      {phone && chip ? <View style={styles.under}>{chip}</View> : null}
      {plan.line ? (
        <View style={styles.rx}>
          <RxMark size={24} />
          <Text style={styles.line}>{plan.line}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.lg, gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  words: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  count: { fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  track: { flex: 1, minWidth: 48, height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  under: { flexDirection: 'row' },
  chip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: color.tealTint },
  chipQuiet: { backgroundColor: color.skeleton },
  chipText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  chipTextQuiet: { color: color.textSecondary },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  line: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, paddingTop: 1 },
});
