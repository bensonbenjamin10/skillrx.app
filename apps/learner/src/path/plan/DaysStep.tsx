import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DayCell, WeekRow } from './flow';

interface Props {
  weeks: WeekRow[];
  picked: ReadonlySet<string>;
  onToggle: (date: string) => void;
  dailyMinutes: number;
  firstMockLabel: string | null;
  /** More weeks can be shown ("Later dates ›"). */
  onLater: (() => void) | null;
}

/**
 * Question 1 (board PlanAsk1Phone): "Which days are different?" Weeks Monday first, this week from today (grey, not a
 * choice: a day is set from tomorrow on), picked days filled teal, the first mock flagged. Each day is a checkbox
 * whose name says the whole date.
 */
export function DaysStep({ weeks, picked, onToggle, dailyMinutes, firstMockLabel, onLater }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.lede}>{`Tap the days that won’t be a normal ${dailyMinutes} minutes. Today’s topics stay.`}</Text>
      {weeks.map((w) => (
        <View key={w.title} style={styles.week}>
          <Text style={styles.weekTitle}>{w.title}</Text>
          <View style={styles.row}>
            {w.cells.map((c, i) => (c ? <Day key={c.date} cell={c} on={picked.has(c.date)} onPress={() => onToggle(c.date)} /> : <View key={i} style={styles.slot} />))}
          </View>
        </View>
      ))}
      {firstMockLabel ? (
        <View style={styles.mockRow}>
          <Text style={styles.flag}>⚑</Text>
          <Text style={styles.mock}>{firstMockLabel}</Text>
        </View>
      ) : null}
      {onLater ? (
        <View style={styles.later}>
          <Button variant="link" label="Later dates ›" accessibilityLabel="Show later dates" onPress={onLater} style={styles.start} />
        </View>
      ) : null}
    </View>
  );
}

function Day({ cell, on, onPress }: { cell: DayCell; on: boolean; onPress: () => void }) {
  const name = cell.today ? `Today, ${cell.day} ${cell.month}` : `${cell.weekday} ${cell.day} ${cell.month}`;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={`${name}${cell.mock ? ', first mock' : ''}`}
      accessibilityState={{ checked: on, disabled: !cell.open }}
      aria-checked={on}
      disabled={!cell.open}
      onPress={onPress}
      {...spaceKey(cell.open ? onPress : null)}
      style={({ pressed }) => [styles.slot, styles.day, cell.today && styles.today, on && styles.on, pressed && styles.pressed]}
    >
      <Text style={[styles.weekday, on && styles.onText, cell.today && styles.todayText]}>{cell.weekday}</Text>
      <Text style={[styles.num, on && styles.onText, cell.today && styles.todayText]}>{cell.day}</Text>
      {cell.mock ? <Text style={[styles.cellFlag, on && styles.onText]}>⚑</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  week: { gap: space.sm },
  weekTitle: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  row: { flexDirection: 'row', gap: 6 },
  slot: { flex: 1, aspectRatio: 0.82, maxHeight: 64 },
  day: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: color.control, backgroundColor: color.surface },
  today: { backgroundColor: color.skeleton, borderColor: color.skeleton },
  on: { backgroundColor: color.teal, borderColor: color.teal },
  pressed: { opacity: 0.85 },
  weekday: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  num: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  onText: { color: color.onAccent },
  todayText: { color: color.muted },
  cellFlag: { position: 'absolute', top: 2, right: 5, fontSize: type.small.size, color: color.amber },
  mockRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flag: { fontSize: type.caption.size, color: color.amber },
  mock: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  later: { alignItems: 'flex-start', marginLeft: -space.sm },
  start: { alignSelf: 'flex-start' },
});
