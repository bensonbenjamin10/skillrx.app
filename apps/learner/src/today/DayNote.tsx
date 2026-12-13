import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, ButtonRow, type LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { dayOffWords } from './dayOff';
import { RxLine } from './RxLine';
import { SkipToNoteLink } from './SkipToNoteLink';

/** An outlined button on the ink card: a quiet line around white words (#66768E, 3.7:1 on ink; D-53). */
const ON_INK = { accent: color.inkOutline, surface: 'transparent', text: color.onAccent } as const;

const COPY = {
  doneToday: { title: 'All done for today', body: 'Your place, answers and progress are saved.' },
  noTopics: { title: 'Your first topics are being reviewed by doctors', body: 'Rx plans your days from signed-off notes only. Your path starts here as soon as the first ones are live.' },
  pathDone: { title: 'You’ve finished every topic published so far', body: 'More notes are being reviewed by doctors; Rx adds them to your path as they are signed off.' },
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
  /** A day off: opens Me → Your weeks. */
  onYourWeeks: () => void;
}

/**
 * Where the session card stands when there is no session (board "States", and TodayOff* for a day set off, D-53): all
 * done for today (tomorrow's topic and an optional extra, offered only once the meter shows free reading left),
 * nothing published yet for the doctor's textbook, every live topic finished, or a day off as planned. Cards still
 * due today keep their way in. In the session card's own frame, so its words start on the same line as every card.
 */
export function DayNote({ today, layoutClass, headStart: offered, onOpen, onRefresh, onStartRecall, startingRecall, onYourWeeks }: Props) {
  const large = layoutClass !== 'phone';
  if (today.status === 'dayOff') {
    const w = dayOffWords(today, offered);
    const next = today.next;
    const offers = [
      w.recall ? (
        <Button key="recall" variant="secondary" compact colors={ON_INK} busy={startingRecall} label={startingRecall ? 'Starting…' : w.recall.label} accessibilityHint={w.recall.hint} onPress={onStartRecall} />
      ) : null,
      w.readAhead && next ? <Button key="ahead" variant="secondary" compact colors={ON_INK} label="Read ahead" onPress={() => onOpen(next.slug)} /> : null,
    ].filter(Boolean);
    return (
      <View style={styles.card} accessibilityRole="summary">
        <Text style={[styles.kicker, large && styles.kickerLarge]}>Today</Text>
        <Text accessibilityRole="header" style={styles.title}>A day off, as you planned</Text>
        <Text style={styles.body}>{w.body}</Text>
        {w.rx ? <RxLine large={large} text={w.rx} /> : null}
        {offers.length === 2 ? <ButtonRow>{offers}</ButtonRow> : offers}
        {/* Always shown, so the card is never only two lines; today itself is set only from tomorrow on (D-53 rule 1). */}
        <SkipToNoteLink label="Your weeks ›" hint="Opens Your weeks, where days are set." onPress={onYourWeeks} disabled={false} />
      </View>
    );
  }
  const status = today.status === 'ready' ? 'doneToday' : today.status;
  const due = today.recall && today.recall.cards > 0 ? today.recall : null;
  const c = due && status === 'doneToday' ? { ...COPY.doneToday, title: 'Today’s topic is done' } : COPY[status];
  const next = today.next;
  const headStart = !!next && offered;
  return (
    <View style={styles.card} accessibilityRole="summary">
      <Text style={[styles.kicker, large && styles.kickerLarge]}>Today’s session</Text>
      <Text accessibilityRole="header" style={styles.title}>{c.title}</Text>
      <Text style={styles.body}>{c.body}</Text>
      {due ? (
        <Button variant="onDark" busy={startingRecall} label={startingRecall ? 'Starting…' : `Recall ${due.cards} ${due.cards === 1 ? 'card' : 'cards'} · ${due.minutes} min`} onPress={onStartRecall} />
      ) : null}
      {next ? <RxLine large={large} text={`Tomorrow: ${next.title}, about ${next.minutes} min.${headStart ? ' Want a head start?' : ''}`} /> : null}
      {next && headStart ? (
        <Button variant="secondary" label="Read tomorrow’s topic" onPress={() => onOpen(next.slug)} colors={ON_INK} />
      ) : next || status === 'doneToday' ? null : (
        <Button variant="secondary" label="Check again" onPress={onRefresh} colors={ON_INK} />
      )}
    </View>
  );
}

// SessionCard's frame (padding 20, radius 20, its kicker sizes), so every card's words start on the same line (D-53).
const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: color.ink, padding: space.xl, gap: space.md },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideActive },
  kickerLarge: { fontSize: type.label.size, lineHeight: 18 },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.onAccent },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.asideText },
});
