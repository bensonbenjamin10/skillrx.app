import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { dayLetter } from './labels';

/** This week (boards "Today", "Today, tablet", "Today, web"): a tick on each day the doctor read or answered something. */
export function WeekCard({ today, layoutClass }: { today: Today; layoutClass: LayoutClass }) {
  const web = layoutClass === 'desktop';
  const size = layoutClass === 'phone' ? 26 : 30;
  const { streak } = today.week;
  return (
    <View style={[styles.card, web && styles.cardWeb]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>This week</Text>
        <Text style={styles.meta}>{[today.progress.topicsTotal ? `${today.progress.topicsDone} of ${today.progress.topicsTotal} topics` : '', streak > 1 ? `${streak}-day streak` : ''].filter(Boolean).join(' · ')}</Text>
      </View>
      <View style={styles.days}>
        {today.week.days.map((d) => {
          const isToday = d.date === today.date;
          return (
            <View key={d.date} style={styles.day} accessibilityLabel={`${dayLetter(d.date, true)}: ${d.active ? 'studied' : isToday ? 'today' : 'not yet'}`}>
              <Text style={styles.letter}>{dayLetter(d.date, web)}</Text>
              <View style={[{ width: size, height: size, borderRadius: size / 2 }, styles.dot, d.active ? styles.on : isToday ? styles.now : styles.off]}>
                {d.active ? <Text style={styles.tick}>✓</Text> : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 16, paddingVertical: space.md, paddingHorizontal: 14, gap: 10 },
  cardWeb: { borderRadius: 20, padding: space.xxl, gap: 14 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  letter: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  dot: { alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.teal },
  now: { borderWidth: 2, borderColor: color.teal },
  off: { backgroundColor: color.skeleton },
  tick: { fontFamily: font.ui, fontSize: type.small.size, color: color.onAccent },
});
