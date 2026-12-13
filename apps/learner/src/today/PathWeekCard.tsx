import { formatDayMonth, type Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { weekLine } from './labels';

type Mark = 'done' | 'now' | 'next';

/** A row of the path: a 10-point marker (a tick, a filled dot, an empty ring) and its words. */
function PathRow({ mark, text }: { mark: Mark; text: string }) {
  return (
    <View style={styles.pathRow}>
      <View style={styles.markBox} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {mark === 'done' ? <View style={styles.tickMark} /> : <View style={[styles.dot, mark === 'now' ? styles.dotNow : styles.ring]} />}
      </View>
      <Text style={styles[mark]} accessibilityLabel={`${text}${mark === 'done' ? ', done' : mark === 'now' ? ', now' : ''}`}>{text}</Text>
    </View>
  );
}

/** A counted row under the topics ("+12 from earlier weeks"): no marker, the rows' indent. */
function CountRow({ text }: { text: string }) {
  return (
    <View style={styles.pathRow}>
      <View style={styles.markBox} />
      <Text style={styles.next}>{text}</Text>
    </View>
  );
}

/**
 * Your path on a phone (board "Today"): the week of the plan and the pace, this plan-week's topics by their note
 * titles (finished ones stay listed; at most six rows, the rest counted: "+12 from earlier weeks", "+3 more this
 * week"), and the plan-week's progress, counted by the server over the whole week (round 3, A36; review M1). On a
 * finished path the line says so ("Path complete: 12 of 12 topics"), never "0 of 0". The path as a whole is named as
 * such only where it differs from the week; the first mock is a date under it, never a topic row. Every number is the
 * server's. From tablet width Today shows the short card with its door to the Path instead (`PathCard`); the phone
 * keeps this one until its frame with the short card is approved.
 */
export function PathWeekCard({ today }: { today: Today }) {
  const p = today.progress;
  const pace = today.onPace === null ? '' : today.onPace ? ' · on pace' : ' · catching up';
  const topics = p.topics ?? [];
  // An older core sends no week count: count the list it sent.
  const week = p.thisWeek ?? { done: topics.filter((t) => t.state === 'done').length, total: topics.length };
  const finished = today.status === 'pathDone';
  const percent = finished ? p.percent : week.total ? Math.floor((week.done / week.total) * 100) : 0;
  const path =
    !finished && (p.topicsTotal !== week.total || p.topicsDone !== week.done) ? `Path: ${p.topicsDone} of ${p.topicsTotal} topics published so far` : null;
  // An older core sends neither count: its list is the whole week.
  const earlier = p.earlier ?? 0;
  const more = p.more ?? 0;
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>Your path</Text>
        <Text style={styles.meta}>{`Week ${p.week} of ${p.weeks}${pace}`}</Text>
      </View>
      {/* An older core sends no topic list (the client does not parse the wire): the card reads without it. */}
      {earlier ? <CountRow text={`+${earlier} from earlier ${earlier === 1 ? 'week' : 'weeks'}`} /> : null}
      {topics.map((t) => <PathRow key={`${t.state}-${t.title}`} mark={t.state} text={t.title} />)}
      {more ? <CountRow text={`+${more} more this week`} /> : null}
      <View style={styles.bottom}>
        <View style={styles.track} role="progressbar" aria-label={finished ? 'Your path' : `Week ${p.week} of your plan`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <View style={[styles.bar, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.small}>{weekLine(today.status, p.week, week, { done: p.topicsDone, total: p.topicsTotal })}</Text>
        {path ? <Text style={styles.small}>{path}</Text> : null}
        {today.firstMock ? <Text style={styles.small}>{`First mock · ${formatDayMonth(today.firstMock)}`}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 20, padding: space.xl, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { flexShrink: 1, textAlign: 'right', fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  pathRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  markBox: { width: 12, height: type.label.line, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotNow: { backgroundColor: color.teal },
  ring: { borderWidth: 1.5, borderColor: color.muted },
  tickMark: { width: 5, height: 9, marginTop: -2, borderRightWidth: 1.6, borderBottomWidth: 1.6, borderColor: color.textSecondary, transform: [{ rotate: '45deg' }] },
  done: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  now: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText },
  next: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  bottom: { marginTop: space.sm, gap: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  small: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
