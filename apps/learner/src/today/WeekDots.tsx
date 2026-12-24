import type { Today } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { JoinPulse } from './JoinPulse';
import { dayName } from './labels';

/**
 * The week's seven days (boards "Today"): a tick on each day the doctor read or answered something, a rest mark on a
 * day they set off (TodayOff*, D-53), and a short dash on a day before the path began.
 */
export function WeekDots({ today, layoutClass }: { today: Today; layoutClass: LayoutClass }) {
  const size = layoutClass === 'phone' ? 26 : 30;
  return (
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
            <Text style={[styles.letter, isToday && styles.letterToday]}>{dayName(d.date)}</Text>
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
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  letter: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  letterToday: { fontFamily: font.uiSemibold, color: color.ink },
  dot: { alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.teal },
  now: { borderWidth: 2, borderColor: color.teal },
  off: { backgroundColor: color.skeleton },
  // A day still to come or gone by unread: an open ring, dark enough to read as a control (3:1, SH4).
  open: { borderWidth: 1.5, borderColor: color.muted },
  beforeDash: { width: 12, height: 2, borderRadius: 1, backgroundColor: color.muted, opacity: 0.4 },
  dash: { width: 8, height: 2, borderRadius: 1, backgroundColor: color.muted },
  dashToday: { backgroundColor: color.teal },
  tick: { fontFamily: font.ui, fontSize: type.small.size, color: color.onAccent },
});
