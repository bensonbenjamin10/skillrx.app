import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, type LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { topicLine } from './labels';
import { RxLine } from './RxLine';
import { SessionStep } from './SessionStep';

type Session = NonNullable<Today['session']>;

/** How many of the note's sections a phone lists before "+N". */
const PHONE_SECTIONS = 3;

interface Props {
  session: Session;
  /** Today's recall whatever the session holds: shown as done once today's cards are all rated. */
  recall: Today['recall'];
  firstDay: boolean;
  layoutClass: LayoutClass;
  onStart: () => void;
  /** Start with recall: the session loads, then the recall screen opens (R1-07). */
  onStartRecall: () => void;
  startingRecall: boolean;
}

/**
 * Today's session (spine step 10, boards "Today", "Today, tablet", "Today, web"): one ordered session on an ink card,
 * recall then the topic then questions, each with its time, Rx's reason, and one Start. Recall (R1-07) leads while
 * cards are still to rate (Start opens it) and shows a tick once today's are done (Start opens the topic); the
 * question set appears when the server sends one. The note's sections show on every size ("In today's note", three and
 * "+N" on phones), and Start is the card's full width.
 */
export function SessionCard({ session, recall, firstDay, layoutClass, onStart, onStartRecall, startingRecall }: Props) {
  const large = layoutClass !== 'phone';
  const t = session.topic;
  const doneRecall = !session.recall && !!recall && recall.answered > 0;
  const steps = [
    session.recall ? { title: 'Recall', line: `${session.recall.cards} ${session.recall.cards === 1 ? 'card' : 'cards'} · ${session.recall.minutes} min · misses first`, done: false } : null,
    doneRecall ? { title: 'Recall', line: 'Done for today', done: true } : null,
    { title: t.title, line: topicLine(t), done: false },
    session.questions ? { title: session.questions.title, line: `${session.questions.count} questions · ${session.questions.minutes} min`, done: false } : null,
  ].filter((s) => s !== null);
  const now = steps.findIndex((s) => !s.done);
  // Each step's line carries its own time; the head adds them up only when there is more than one, and Start repeats
  // neither, so a one-step session says "14 min" once.
  const start = session.recall
    ? { label: startingRecall ? 'Starting…' : 'Start with recall', press: onStartRecall }
    : { label: t.taster ? 'Read my first topic' : 'Start the topic', press: onStart };
  // Phones show the first three of the note's sections and how many more, so the card stays one screen tall.
  const shownSections = large ? t.sections : t.sections.slice(0, PHONE_SECTIONS);
  const moreSections = t.sections.length - shownSections.length;
  return (
    <View style={[styles.card, large && styles.cardLarge]}>
      <View style={styles.head}>
        <Text style={[styles.kicker, large && styles.kickerLarge]}>Today's session</Text>
        {steps.length > 1 ? <Text style={[styles.minutes, large && styles.minutesLarge]}>{`${session.minutes} min`}</Text> : null}
      </View>
      <View>
        {firstDay && !session.recall && !doneRecall ? <Text style={styles.noRecall}>No recall yet. Cards start after your first topic.</Text> : null}
        {steps.map((s, i) => (
          <SessionStep key={s.title} n={i + 1} title={s.title} line={s.line} now={i === now} done={s.done} last={i === steps.length - 1} large={large} />
        ))}
      </View>
      <View style={styles.foot}>
        {t.sections.length ? (
          <View style={styles.chips}>
            <Text style={styles.chipsLabel}>In today's note</Text>
            {shownSections.map((s) => (
              <Text key={s} style={styles.chip}>{s}</Text>
            ))}
            {moreSections > 0 ? (
              <Text style={styles.chip} accessibilityLabel={`and ${moreSections} more`}>{`+${moreSections}`}</Text>
            ) : null}
          </View>
        ) : null}
        <RxLine text={session.reason} large={large} />
      </View>
      <Button variant="onDark" label={start.label} busy={startingRecall && !!session.recall} onPress={start.press} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: color.ink, paddingTop: 18, paddingHorizontal: 18, paddingBottom: space.lg, gap: 10 },
  cardLarge: { borderRadius: 22, padding: 26, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.asideActive },
  kickerLarge: { fontSize: type.label.size },
  minutes: { fontFamily: font.ui, fontSize: type.caption.size, color: color.asideText },
  minutesLarge: { fontSize: type.label.size },
  noRecall: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText, paddingBottom: space.xs },
  foot: { borderTopWidth: 1, borderTopColor: color.sessionLine, paddingTop: 10, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  chipsLabel: { fontFamily: font.ui, fontSize: type.caption.size, color: color.asideText },
  chip: { fontFamily: font.ui, fontSize: type.caption.size, color: color.onAccent, backgroundColor: color.sessionChip, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 10, overflow: 'hidden' },
});
