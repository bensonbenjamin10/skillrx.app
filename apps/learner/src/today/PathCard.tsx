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

/**
 * Your path (boards "Today, tablet" and "Today, web"): the week of the plan and the pace, the chapters around today,
 * the first mock, and how much of the path is done. Every number is the server's.
 */
export function PathCard({ today, web }: { today: Today; web: boolean }) {
  const p = today.progress;
  const { done, now, next } = around(today);
  const pace = today.onPace === null ? '' : today.onPace ? ' · on pace' : ' · catching up';
  return (
    <View style={[styles.card, web && styles.cardWeb]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>Your path</Text>
        <Text style={styles.meta}>{`Week ${p.week} of ${p.weeks}${web ? pace : ''}`}</Text>
      </View>
      {done && done.done === done.total ? <Text style={styles.done}>{`✓ ${done.title}`}</Text> : null}
      {now ? <Text style={styles.now}>{`● ${now.title} · ${Math.floor((now.done / now.total) * 100)}%`}</Text> : null}
      {next ? <Text style={styles.next}>{`○ ${next.title}`}</Text> : null}
      {today.firstMock ? <Text style={styles.next}>{`○ First mock · ${formatDayMonth(today.firstMock)}`}</Text> : null}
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
  done: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  now: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
  next: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  bottom: { marginTop: space.sm, gap: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: color.skeleton, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: color.teal },
  small: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
