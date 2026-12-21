import type { Today } from '@skillrx/contracts';
import { color, font, level, numerals, radius, space, type } from '@skillrx/tokens';
import { Button, ProgressFill } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { finishLine, laterHead, pathCount } from './labels';

/**
 * Your path, on Today at every size (boards TodayPhoneShortPath, TodayIsland*, TodayWebIsland; premium pass SH4-SH6): how much of
 * the path is read, a bar that says the same, the path's one finish date (the Path's), the next topic after today's with
 * its day, and the door to the Path tab, where the whole
 * plan is laid out week by week. Today does not list the week's notes: the Path does (design pass on PR 61,
 * W2; on a phone too since TodayPhoneShortPath). Every number is the server's, and the path's (every published topic), so the count and the bar agree with the
 * Path tab's. With nothing published yet there is no path to show, and no card: the session card says so.
 */
export function PathCard({ today, onOpen, fill = false }: { today: Today; onOpen: () => void; fill?: boolean }) {
  const p = today.progress;
  if (!p.topicsTotal) return null;
  const line = finishLine(today.status, today.finishBy, today.onPace, today.exam.date);
  // The next topic after today's, with its day, only while there is a session today: on a day done or off, the
  // session card already offers it.
  const later = today.status === 'ready' ? today.later ?? null : null;
  return (
    <View style={[styles.card, fill && styles.fill]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>Your path</Text>
        <Text style={styles.meta}>{pathCount(p.topicsDone, p.topicsTotal)}</Text>
      </View>
      <View style={styles.track} role="progressbar" aria-label="Topics read" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent}>
        <ProgressFill percent={p.percent} style={styles.bar} />
      </View>
      {line ? <Text style={styles.line}>{line}</Text> : null}
      {later ? (
        <View style={styles.later}>
          <Text style={styles.laterHead}>{laterHead(later.on, today.date)}</Text>
          <Text style={styles.laterTitle} numberOfLines={2}>{later.topic.title}</Text>
        </View>
      ) : null}
      <Button variant="link" label="See your whole path ›" accessibilityLabel="See your whole path" onPress={onOpen} style={styles.door} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Beside its pair on an upright tablet: as tall as the other card (ADR-0033).
  fill: { flex: 1 },
  // The door is the card's last row and brings its own touch height, so the card's foot is shorter by what that adds.
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, ...level.card, padding: space.xl, paddingBottom: space.sm, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { flexShrink: 1, textAlign: 'right', fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary, ...numerals },
  track: { height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  later: { paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.border, gap: 2 },
  laterHead: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  laterTitle: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  // At the card's left edge: the link pads its sides for its touch target, so its words line up with the line above.
  door: { alignSelf: 'flex-start', marginLeft: -space.sm },
});
