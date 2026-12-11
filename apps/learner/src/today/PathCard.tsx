import { formatDayMonth, type Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

type Chapter = Today['progress']['chapters'][number];

/** The chapter today's topic is in, the one finished before it and the one after, in the plan's order. */
function around(today: Today): { done: Chapter | null; now: Chapter | null; next: Chapter | null } {
  const cs = today.progress.chapters;
  const slugChapter = (today.session?.topic ?? today.next)?.chapter.number;
  let i = cs.findIndex((c) => c.number === slugChapter);
  if (i < 0) i = cs.findIndex((c) => c.done < c.total);
  if (i < 0) return { done: cs.at(-1) ?? null, now: null, next: null };
  return { done: i > 0 ? cs[i - 1]! : null, now: cs[i]!, next: cs[i + 1] ?? null };
}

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

/**
 * Your path (boards "Today, tablet" and "Today, web"): the week of the plan and the pace, the chapters around today,
 * the first mock, and how much of the path is done. Every number is the server's.
 */
export function PathCard({ today, web }: { today: Today; web: boolean }) {
  const p = today.progress;
  const { done, now, next } = around(today);
  const pace = today.onPace === null ? '' : today.onPace ? ' · on pace' : ' · catching up';
  // A chapter of one topic is named by that topic, as the session card names it ("Community-acquired pneumonia", not
  // the textbook's "Pneumonia" beside it).
  const topic = today.session?.topic ?? today.next;
  const nowTitle = now && now.total === 1 && topic?.chapter.number === now.number ? topic.title : now?.title;
  return (
    <View style={[styles.card, web && styles.cardWeb]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>Your path</Text>
        <Text style={styles.meta}>{`Week ${p.week} of ${p.weeks}${web ? pace : ''}`}</Text>
      </View>
      {done && done.done === done.total ? <PathRow mark="done" text={done.title} /> : null}
      {now ? <PathRow mark="now" text={`${nowTitle} · ${Math.floor((now.done / now.total) * 100)}%`} /> : null}
      {next ? <PathRow mark="next" text={next.title} /> : null}
      {today.firstMock ? <PathRow mark="next" text={`First mock · ${formatDayMonth(today.firstMock)}`} /> : null}
      <View style={styles.bottom}>
        <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: p.percent }}>
          <View style={[styles.bar, { width: `${p.percent}%` }]} />
        </View>
        <View style={styles.head}>
          <Text style={styles.small}>{`${p.percent}% of the path`}</Text>
          <Text style={styles.small}>{`${p.topicsDone} of ${p.topicsTotal} topics`}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 20, paddingVertical: 18, paddingHorizontal: space.xl, gap: 10 },
  cardWeb: { padding: space.xxl, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  pathRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  markBox: { width: 12, height: 12, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotNow: { backgroundColor: color.teal },
  ring: { borderWidth: 1.5, borderColor: color.muted },
  tickMark: { width: 5, height: 9, marginTop: -2, borderRightWidth: 1.6, borderBottomWidth: 1.6, borderColor: color.textSecondary, transform: [{ rotate: '45deg' }] },
  done: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  now: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
  next: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  bottom: { marginTop: space.sm, gap: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  small: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
