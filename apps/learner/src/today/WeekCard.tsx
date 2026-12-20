import type { Today } from '@skillrx/contracts';
import { color, font, level, numerals, radius, space, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { JoinPulse } from './JoinPulse';
import { beganLine, dayName } from './labels';

/**
 * This week (boards "Today", "Today, tablet", "Today, web"): a tick on each day the doctor read or answered something,
 * and a rest mark on a day they set off (TodayOff*, D-53).
 */
export function WeekCard({ today, layoutClass, fill = false }: { today: Today; layoutClass: LayoutClass; fill?: boolean }) {
  const size = layoutClass === 'phone' ? 26 : 30;
  const { streak } = today.week;
  const began = beganLine(today.week.days, today.date);
  return (
    <View style={[styles.card, fill && styles.fill]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>This week</Text>
        {/* The topic count is the path's (one place, A36); the week says only its streak. */}
        {streak > 1 ? <Text style={styles.meta}>{`${streak} days in a row`}</Text> : null}
      </View>
      <View style={styles.days}>
        {today.week.days.map((d) => {
          const isToday = d.date === today.date;
          // A day set off and not read on: a rest mark, a dash in the dot (teal in today's ring), and the streak goes
          // on over it (D-53). Read on, it is an ordinary day with its tick.
          const rest = !!d.off && !d.active;
          // A day before the path began is no missed day: no ring, a short dash (premium pass SH4-SH6).
          const before = !!d.before && !d.active;
          return (
            <View key={d.date} style={styles.day} accessibilityLabel={`${dayName(d.date)}: ${d.active ? 'studied' : before ? 'before your path began' : rest ? 'day off' : isToday ? 'today' : 'not yet'}`}>
              <Text style={styles.letter}>{dayName(d.date)}</Text>
              {/* Today's dot pulses once as the day joins the week (SH3); every other dot is simply what it is. */}
              <JoinPulse active={isToday && d.active}>
                {(tick) => (
                  <View style={[{ width: size, height: size, borderRadius: size / 2 }, styles.dot, d.active ? styles.on : before ? null : isToday ? styles.now : rest ? styles.off : styles.open]}>
                    {d.active ? <Animated.Text style={[styles.tick, { opacity: tick }]}>✓</Animated.Text> : before ? <View style={styles.beforeDash} /> : rest ? <View style={[styles.dash, isToday && styles.dashToday]} /> : null}
                  </View>
                )}
              </JoinPulse>
            </View>
          );
        })}
      </View>
      {began ? <Text style={[styles.began, fill && styles.foot]}>{began}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Beside its pair on an upright tablet: as tall as the other card (ADR-0033).
  fill: { flex: 1 },
  foot: { marginTop: 'auto' },
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, ...level.card, padding: space.xl, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted, ...numerals },
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  letter: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  dot: { alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.teal },
  now: { borderWidth: 2, borderColor: color.teal },
  off: { backgroundColor: color.skeleton },
  // A day still to come or gone by unread: an open ring, dark enough to read as a control (3:1, SH4).
  open: { borderWidth: 1.5, borderColor: color.muted },
  beforeDash: { width: 12, height: 2, borderRadius: 1, backgroundColor: color.muted, opacity: 0.4 },
  began: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  dash: { width: 8, height: 2, borderRadius: 1, backgroundColor: color.muted },
  dashToday: { backgroundColor: color.teal },
  tick: { fontFamily: font.ui, fontSize: type.small.size, color: color.onAccent },
});
