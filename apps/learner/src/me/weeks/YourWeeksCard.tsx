import type { YourWeeks } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cardLine, rowsOf, type WeeksRow } from './edit';
import { WeeksRowView } from './WeeksRowView';

/** Shown when nothing is set: the rows' place says so, in the card's own words. */
export const NONE_SET = 'None yet. Every day is your daily time.';

interface Props {
  weeks: YourWeeks | null;
  busy: boolean;
  onChange: (row: WeeksRow) => void;
  onClear: (row: WeeksRow) => void;
  onPlans: () => void;
}

/**
 * Me's "Your weeks" card (boards PlanMePhone, PlanMeFirstPhone, PlanMeCutPhone; D-53, D-67): what the doctor asked to
 * read first, then the days that differ from their daily time, each with its Clear; and, once while any row is cut,
 * the foot that says why with "See plans ›". Every row's words are the server's. Its title is the page's heading.
 */
export function YourWeeksCard({ weeks, busy, onChange, onClear, onPlans }: Props) {
  const rows = rowsOf(weeks);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={1} style={styles.title}>Your weeks</Text>
        <View style={styles.chip}>
          <Text style={styles.chipText}>Set with Rx</Text>
        </View>
      </View>
      <Text style={styles.line}>{cardLine(weeks)}</Text>
      {rows.length ? (
        <View style={styles.rows}>
          {rows.map((row, i) => (
            <Fragment key={row.kind === 'first' ? 'first' : row.run.from}>
              {i > 0 ? <View style={styles.rule} /> : null}
              <WeeksRowView row={row} disabled={busy} onChange={() => onChange(row)} onClear={() => onClear(row)} />
            </Fragment>
          ))}
        </View>
      ) : (
        <Text style={styles.none}>{NONE_SET}</Text>
      )}
      {weeks?.note ? (
        <>
          <View style={styles.rule} />
          <View style={styles.foot}>
            <Text style={styles.footText}>{weeks.note}</Text>
            <Button variant="link" label="See plans ›" accessibilityLabel="See plans" onPress={onPlans} />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.xs },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  chip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: color.tealTint },
  chipText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  line: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  rows: { marginTop: space.xs },
  rule: { height: 1, backgroundColor: color.border },
  none: { marginTop: space.md, marginBottom: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  foot: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 52 },
  footText: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
