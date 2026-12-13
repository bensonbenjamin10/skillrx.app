import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { dayName } from './labels';

/**
 * This week (boards "Today", "Today, tablet", "Today, web"): a tick on each day the doctor read or answered something,
 * and a rest mark on a day they set off (TodayOff*, D-53).
 */
export function WeekCard({ today, layoutClass }: { today: Today; layoutClass: LayoutClass }) {
  const size = layoutClass === 'phone' ? 26 : 30;
  const { streak } = today.week;
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>This week</Text>
        {/* The topic count is the path's (one place, A36); the week says only its streak. */}
        {streak > 1 ? <Text style={styles.meta}>{`${streak}-day streak`}</Text> : null}
      </View>
      <View style={styles.days}>
        {today.week.days.map((d) => {
          const isToday = d.date === today.date;
          // A day set off and not read on: a rest mark, a dash in the dot (teal in today's ring), and the streak goes
          // on over it (D-53). Read on, it is an ordinary day with its tick.
          const rest = !!d.off && !d.active;
          return (
            <View key={d.date} style={styles.day} accessibilityLabel={`${dayName(d.date)}: ${d.active ? 'studied' : rest ? 'day off' : isToday ? 'today' : 'not yet'}`}>
              <Text style={styles.letter}>{dayName(d.date)}</Text>
              <View style={[{ width: size, height: size, borderRadius: size / 2 }, styles.dot, d.active ? styles.on : isToday ? styles.now : styles.off]}>
                {d.active ? <Text style={styles.tick}>✓</Text> : rest ? <View style={[styles.dash, isToday && styles.dashToday]} /> : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 20, padding: space.xl, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  letter: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  dot: { alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.teal },
  now: { borderWidth: 2, borderColor: color.teal },
  off: { backgroundColor: color.skeleton },
  dash: { width: 8, height: 2, borderRadius: 1, backgroundColor: color.muted },
  dashToday: { backgroundColor: color.teal },
  tick: { fontFamily: font.ui, fontSize: type.small.size, color: color.onAccent },
});
