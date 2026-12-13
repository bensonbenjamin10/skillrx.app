import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { pathCount, pathLine } from './labels';

/**
 * Your path, on Today (boards TodayIsland*, TodayWebIsland): how much of the path is read, a bar that says the same,
 * the week of the plan with the first mock's date, and the door to the Path tab, where the whole plan is laid out
 * week by week. Today no longer lists the week's notes: the Path does (design pass on PR 61, W2). Every number is the
 * server's, and the path's (every published topic), so the count and the bar agree with the Path tab's.
 */
export function PathCard({ today, onOpen }: { today: Today; onOpen: () => void }) {
  const p = today.progress;
  const count = pathCount(p.topicsDone, p.topicsTotal);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>Your path</Text>
        {count ? <Text style={styles.meta}>{count}</Text> : null}
      </View>
      <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel="Topics read" accessibilityValue={{ min: 0, max: 100, now: p.percent }}>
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
