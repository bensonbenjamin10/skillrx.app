import type { Today } from '@skillrx/contracts';
import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Button, type LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { HeadphonesIcon } from '../reader/listen/HeadphonesIcon';
import type { SkipOffer } from '../meter/model';
import type { ListeningLine } from './listening';
import { topicLine } from './labels';
import { RxLine } from './RxLine';
import { SessionStep } from './SessionStep';
import { SkipToNoteLink } from './SkipToNoteLink';

type Session = NonNullable<Today['session']>;

/** How many of the note's sections a phone lists before "+N": two short rows at most (round 2, A41). */
const PHONE_SECTIONS = 2;

interface Props {
  session: Session;
  /** The kicker: "Today’s session", with " · a short day" or " · a long day" on a day the doctor set (D-53). */
  kicker: { text: string; spoken: string };
  /** Today's recall whatever the session holds: shown as done once today's cards are all rated. */
  recall: Today['recall'];
  firstDay: boolean;
  layoutClass: LayoutClass;
  onStart: () => void;
  /** Start with recall: the session loads, then the recall screen opens (R1-07). */
  onStartRecall: () => void;
  startingRecall: boolean;
  /** The way past recall: offered when the note can be opened now; its room kept while that is not yet known. */
  skip: SkipOffer;
  /**
   * Today's listening note is this session's note (`foldedListening`, design ruling 15 Dec): Start reads "Resume
   * listening" and plays from her place, with the section under it and a quiet "Read instead" that opens the same
   * place with no voice.
   */
  listening?: { line: ListeningLine; onListen: () => void; onRead: () => void } | null;
}

/**
 * Today's session (spine step 10, boards "Today", "Today, tablet", "Today, web"): one ordered session on an ink card,
 * recall then the topic then questions, each with its time, Rx's reason, and one Start. Recall (R1-07) leads while
 * cards are still to rate (Start opens it) and shows a tick once today's are done (Start opens the topic); the
 * question set appears when the server sends one. The note's sections show on every size ("In today's note", three and
 * "+N" on phones), and Start is the card's full width. While recall leads, a quiet link under Start, "Skip to the
 * note" (boards TodaySkip*, D-52), opens the note at once; the cards stay due. The steps are never tappable: the two
 * doors are Start and the link.
 */
export function SessionCard({ session, kicker, recall, firstDay, layoutClass, onStart, onStartRecall, startingRecall, skip, listening }: Props) {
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
    : listening
      ? { label: 'Resume listening', press: listening.onListen }
      : { label: t.taster ? 'Read my first topic' : 'Start the topic', press: onStart };
  const listens = !session.recall && listening ? listening : null;
  // Phones show the first three of the note's sections and how many more, so the card stays one screen tall.
  const shownSections = large ? t.sections : t.sections.slice(0, PHONE_SECTIONS);
  const moreSections = t.sections.length - shownSections.length;
  // There is something to skip, and somewhere to go (or that is not yet known, and the link's room is kept).
  const skips = !!session.recall && skip !== 'none';
  return (
    <View style={[styles.card, large && styles.cardLarge, (skips || !!listens) && styles.cardSkip]}>
      <View style={styles.head}>
        <Text style={[styles.kicker, large && styles.kickerLarge]} accessibilityLabel={kicker.spoken}>{kicker.text}</Text>
        {steps.length > 1 ? <Text style={[styles.minutes, large && styles.minutesLarge]}>{`${session.minutes} min`}</Text> : null}
      </View>
      <View>
        {firstDay && !session.recall && !doneRecall ? <Text style={styles.noRecall}>No recall yet. Cards start after your first topic.</Text> : null}
        {steps.map((s, i) => (
          <SessionStep key={s.title} n={steps.length > 1 ? i + 1 : null} title={s.title} line={s.line} now={i === now} done={s.done} last={i === steps.length - 1} large={large} />
        ))}
      </View>
      <View style={styles.foot}>
        {t.sections.length ? (
          <View style={styles.sections}>
            <Text style={styles.chipsLabel}>In today’s note</Text>
            <View style={styles.chips}>
              {shownSections.map((s) => (
                <Text key={s} numberOfLines={1} style={[styles.chip, large ? null : styles.chipPhone]}>{s}</Text>
              ))}
              {moreSections > 0 ? (
                <Text style={styles.chip} accessibilityLabel={`and ${moreSections} more`}>{`+${moreSections}`}</Text>
              ) : null}
            </View>
          </View>
        ) : null}
        <RxLine text={session.reason} large={large} />
      </View>
      <Button
        variant="onDark"
        label={start.label}
        busy={startingRecall && !!session.recall}
        onPress={start.press}
        icon={listens ? <HeadphonesIcon color={color.onAccent} /> : undefined}
        accessibilityLabel={listens?.line.label}
        accessibilityHint={listens ? 'Opens the note and plays from there' : undefined}
      />
      {listens ? (
        <>
          <Text numberOfLines={2} style={styles.listenLine}>{listens.line.section}</Text>
          <SkipToNoteLink label="Read instead" hint="Opens the note at the same place, without the voice." onPress={listens.onRead} disabled={false} />
        </>
      ) : null}
      {skips && skip === 'offered' ? <SkipToNoteLink onPress={onStart} disabled={startingRecall} /> : null}
      {skips && skip === 'waiting' ? <View style={styles.skipRoom} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: color.ink, padding: space.xl, gap: 10 },
  cardLarge: { gap: space.md },
  // The link's own box ends the card, as "See your whole path" ends the path card.
  cardSkip: { paddingBottom: space.sm },
  skipRoom: { height: touchTarget },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.asideActive },
  kickerLarge: { fontSize: type.label.size },
  minutes: { fontFamily: font.ui, fontSize: type.caption.size, color: color.asideText },
  minutesLarge: { fontSize: type.label.size },
  listenLine: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText, textAlign: 'center' },
  noRecall: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText, paddingBottom: space.xs },
  foot: { borderTopWidth: 1, borderTopColor: color.sessionLine, paddingTop: 10, gap: 10 },
  sections: { gap: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  chipPhone: { maxWidth: '100%' },
  chipsLabel: { fontFamily: font.ui, fontSize: type.caption.size, color: color.asideText },
  chip: { fontFamily: font.ui, fontSize: type.caption.size, color: color.onAccent, backgroundColor: color.sessionChip, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 10, overflow: 'hidden' },
});
