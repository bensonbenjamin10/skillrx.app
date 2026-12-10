import type { Today } from '@skillrx/contracts';
import { color, font, radius, space } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { topicLine } from './labels';
import { RxLine } from './RxLine';
import { SessionStep } from './SessionStep';

type Session = NonNullable<Today['session']>;

/**
 * Today's session (spine step 10, boards "Today", "Today, tablet", "Today, web"): one ordered session on an ink card,
 * recall then the topic then questions, each with its time, Rx's reason, and one Start. Recall (R1-07) and the
 * question set appear when the server sends them; until then the topic is the session.
 */
export function SessionCard({ session, firstDay, layoutClass, onStart }: { session: Session; firstDay: boolean; layoutClass: LayoutClass; onStart: () => void }) {
  const large = layoutClass !== 'phone';
  const t = session.topic;
  const steps = [
    session.recall ? { title: 'Recall', line: `${session.recall.cards} cards · ${session.recall.minutes} min · misses first` } : null,
    { title: t.title, line: topicLine(t, layoutClass === 'desktop') },
    session.questions ? { title: session.questions.title, line: `${session.questions.count} questions · ${session.questions.minutes} min` } : null,
  ].filter((s) => s !== null);
  const start = session.recall
    ? { label: 'Start with recall', extra: `${session.recall.minutes} min` }
    : { label: t.taster ? 'Start my taster topic' : 'Start the topic', extra: `${t.minutes} min` };
  return (
    <View style={[styles.card, large && styles.cardLarge]}>
      <View style={styles.head}>
        <Text style={[styles.kicker, large && styles.kickerLarge]}>Today's session</Text>
        <Text style={[styles.minutes, large && styles.minutesLarge]}>{layoutClass === 'tablet' ? `${session.minutes} min` : `${session.minutes} min · your daily time`}</Text>
      </View>
      <View>
        {firstDay && !session.recall ? <Text style={styles.noRecall}>No recall yet. Cards start after your first topic.</Text> : null}
        {steps.map((s, i) => (
          <SessionStep key={s.title} n={i + 1} title={s.title} line={s.line} first={i === 0} last={i === steps.length - 1} large={large} />
        ))}
      </View>
      <View style={styles.foot}>
        {large && t.sections.length ? (
          <View style={styles.chips}>
            <Text style={styles.chipsLabel}>In today's note</Text>
            {t.sections.map((s) => (
              <Text key={s} style={styles.chip}>{s}</Text>
            ))}
          </View>
        ) : null}
        <RxLine text={session.reason} large={large} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${start.label}, ${start.extra}`}
        onPress={onStart}
        style={({ pressed }) => [styles.start, layoutClass === 'desktop' && styles.startWeb, pressed && styles.dim]}
      >
        <Text style={styles.startText}>
          {start.label}
          <Text style={styles.startExtra}>{` · ${start.extra}`}</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: color.ink, paddingTop: 18, paddingHorizontal: 18, paddingBottom: space.lg, gap: 10 },
  cardLarge: { borderRadius: 22, padding: 26, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontFamily: font.uiSemibold, fontSize: 13, color: color.asideActive },
  kickerLarge: { fontSize: 15 },
  minutes: { fontFamily: font.ui, fontSize: 13, color: color.asideText },
  minutesLarge: { fontSize: 14 },
  noRecall: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.asideText, paddingBottom: space.xs },
  foot: { borderTopWidth: 1, borderTopColor: color.sessionLine, paddingTop: 10, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  chipsLabel: { fontFamily: font.ui, fontSize: 13, color: color.asideText },
  chip: { fontFamily: font.ui, fontSize: 13, color: color.onAccent, backgroundColor: color.sessionChip, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 10, overflow: 'hidden' },
  start: { minHeight: 50, borderRadius: radius.lg, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  startWeb: { alignSelf: 'flex-start', minHeight: 48, borderRadius: radius.md, paddingHorizontal: space.xxxl },
  startText: { fontFamily: font.uiSemibold, fontSize: 16, color: color.onAccent },
  startExtra: { fontFamily: font.ui, color: color.onAccentSoft },
  dim: { opacity: 0.85 },
});
