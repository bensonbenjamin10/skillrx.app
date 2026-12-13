import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { pathCount, pathLine } from './labels';

/**
 * Your path, on Today at every size (boards TodayPhoneShortPath, TodayIsland*, TodayWebIsland): how much of the path is read, a bar
 * that says the same, the week of the plan with the first mock's date, and the door to the Path tab, where the whole
 * plan is laid out week by week. Today does not list the week's notes: the Path does (design pass on PR 61,
 * W2; on a phone too since TodayPhoneShortPath). Every number is the server's, and the path's (every published topic), so the count and the bar agree with the
 * Path tab's. With nothing published yet there is no path to show, and no card: the session card says so.
 */
export function PathCard({ today, onOpen }: { today: Today; onOpen: () => void }) {
  const p = today.progress;
  if (!p.topicsTotal) return null;
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>Your path</Text>
        <Text style={styles.meta}>{pathCount(p.topicsDone, p.topicsTotal)}</Text>
      </View>
      <View style={styles.track} role="progressbar" aria-label="Topics read" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent}>
        <View style={[styles.bar, { width: `${p.percent}%` }]} />
      </View>
      <Text style={styles.line}>{pathLine(today.status, p.week, today.firstMock)}</Text>
      <Button variant="link" label="See your whole path ›" accessibilityLabel="See your whole path" onPress={onOpen} style={styles.door} />
    </View>
  );
}

const styles = StyleSheet.create({
  // The door is the card's last row and brings its own touch height, so the card's foot is shorter by what that adds.
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 20, padding: space.xl, paddingBottom: space.sm, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { flexShrink: 1, textAlign: 'right', fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  track: { height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  // At the card's left edge: the link pads its sides for its touch target, so its words line up with the line above.
  door: { alignSelf: 'flex-start', marginLeft: -space.sm },
});
