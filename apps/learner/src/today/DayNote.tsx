import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, type LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { RxLine } from './RxLine';

/** An outlined button on the ink card: a quiet line around white words. */
const ON_INK = { accent: color.asideLine, surface: 'transparent', text: color.onAccent } as const;

const COPY = {
  doneToday: { title: 'All done for today.', body: 'Your place, answers and progress are saved.' },
  noTopics: { title: 'Your first topics are being reviewed by doctors.', body: 'Rx plans your days from signed-off notes only. Your path starts here as soon as the first ones are live.' },
  pathDone: { title: "You've finished every topic published so far.", body: 'More notes are being reviewed by doctors; Rx adds them to your path as they are signed off.' },
} as const;

interface Props {
  today: Today;
  layoutClass: LayoutClass;
  /**
   * Offer tomorrow's topic now: only once the meter is known and free reading is left (a head start at the limit would
   * only open on the limit; while the meter is unknown the offer waits, so it never appears and then vanishes).
   */
  headStart: boolean;
  onOpen: (slug: string) => void;
  onRefresh: () => void;
  /** Cards still due today (R1-07): recall is reached from here when no topic is left. */
  onStartRecall: () => void;
  startingRecall: boolean;
}

/**
 * Where the session card stands when there is no session (board "States"): all done for today (tomorrow's topic and an
 * optional extra, offered only once the meter shows free reading left), nothing published yet for the doctor's textbook, or every live topic finished. Cards still due today
 * keep their way in: "Do your N due cards" leads to recall.
 */
export function DayNote({ today, layoutClass, headStart: offered, onOpen, onRefresh, onStartRecall, startingRecall }: Props) {
  const status = today.status === 'ready' ? 'doneToday' : today.status;
  const due = today.recall && today.recall.cards > 0 ? today.recall : null;
  const c = due && status === 'doneToday' ? { ...COPY.doneToday, title: "Today's topic is done." } : COPY[status];
  const next = today.next;
  const headStart = !!next && offered;
  return (
    <View style={[styles.card, layoutClass !== 'phone' && styles.cardLarge]} accessibilityRole="summary">
      <Text style={styles.kicker}>Today's session</Text>
      <Text accessibilityRole="header" style={styles.title}>{c.title}</Text>
      <Text style={styles.body}>{c.body}</Text>
      {due ? (
        <Button variant="onDark" busy={startingRecall} label={startingRecall ? 'Starting…' : `Do your ${due.cards} due ${due.cards === 1 ? 'card' : 'cards'} · ${due.minutes} min`} onPress={onStartRecall} />
      ) : null}
      {next ? <RxLine large={layoutClass !== 'phone'} text={`Tomorrow: ${next.title}, about ${next.minutes} min.${headStart ? ' Want a head start?' : ''}`} /> : null}
      {next && headStart ? (
        <Button variant="secondary" label="Read tomorrow's topic now" onPress={() => onOpen(next.slug)} colors={ON_INK} />
      ) : next || status === 'doneToday' ? null : (
        <Button variant="secondary" label="Check again" onPress={onRefresh} colors={ON_INK} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: color.ink, padding: 18, gap: 10 },
  cardLarge: { borderRadius: 22, padding: 26, gap: space.md },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.asideActive },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.onAccent },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.asideText },
});
