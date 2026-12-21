import type { PathPlan } from '@skillrx/contracts';
import { color, font, numerals, radius, space, type } from '@skillrx/tokens';
import { Button, ProgressFill, RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { countOf, paceChip } from './view';

/**
 * How far along the plan the doctor is (boards Path*): the topics read of the path's, a bar that says the same, the
 * pace, and Rx's one line on it. A phone puts the pace under the count; wider, the three share a row. Every number and
 * the line are the server's. Under the line, the set days' sentence ("Your weeks: …") and its Clear (D-53, D-67).
 */
export function PathSummary({ plan, phone, onChange, onClearWeeks, clearing = false }: { plan: PathPlan; phone: boolean; onChange?: () => void; onClearWeeks?: () => void; clearing?: boolean }) {
  // The set days' sentence and its Clear, only while the sentence names something (D-67 rules 8 and 10).
  const weeksLine = plan.yourWeeks?.line ?? null;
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
        <View style={styles.track} role="progressbar" aria-label="Topics read" aria-valuemin={0} aria-valuemax={100} aria-valuenow={plan.percent}>
          <ProgressFill percent={plan.percent} style={styles.fill} />
        </View>
        {phone ? null : chip}
      </View>
      {phone && chip ? <View style={styles.under}>{chip}</View> : null}
      {plan.line ? (
        <View style={styles.rx}>
          <RxMark size={24} />
          <View style={styles.fill1}>
            <Text style={styles.line}>{plan.line}</Text>
            {weeksLine ? <Text style={styles.weeks}>{weeksLine}</Text> : null}
          </View>
        </View>
      ) : weeksLine ? (
        // No pace line (a finished path): the sentence stands alone at the same edge, so its Clear never does (review M2).
        <Text style={[styles.weeks, styles.alone]}>{weeksLine}</Text>
      ) : null}
      {onChange || (weeksLine && onClearWeeks) ? (
        <View style={styles.actions}>
          {onChange ? <Button variant="link" label="Change this ›" accessibilityLabel="Change your weeks with Rx" onPress={onChange} disabled={clearing} /> : null}
          {weeksLine && onClearWeeks ? <Button variant="link" label="Clear" accessibilityLabel="Clear your weeks" accessibilityHint="Your set days go back to your daily time." colors={{ text: color.ink }} onPress={onClearWeeks} disabled={clearing} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.lg, gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  words: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  count: { fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, ...numerals },
  track: { flex: 1, minWidth: 48, height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  under: { flexDirection: 'row' },
  chip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: color.tealTint },
  chipQuiet: { backgroundColor: color.skeleton },
  chipText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  chipTextQuiet: { color: color.textSecondary },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  fill1: { flex: 1, gap: space.xs },
  alone: { marginLeft: 34 },
  weeks: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  // Under Rx's words: the link's words at their left edge (the mark is 24 wide and 10 from them; the link pads 8).
  actions: { flexDirection: 'row', gap: space.sm, marginLeft: 34 - space.sm, marginTop: -space.sm },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, paddingTop: 1 },
});
