import type { Today } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RxLine } from './RxLine';

const COPY = {
  doneToday: { title: 'All done for today.', body: 'Your place, answers and progress are saved.' },
  noTopics: { title: 'Your first topics are being reviewed by doctors.', body: 'Rx plans your days from signed-off notes only. Your path starts here as soon as the first ones are live.' },
  pathDone: { title: "You've finished every topic published so far.", body: 'More notes are being reviewed by doctors; Rx adds them to your path as they are signed off.' },
} as const;

interface Props {
  today: Today;
  layoutClass: LayoutClass;
  onOpen: (slug: string) => void;
  onRefresh: () => void;
  /** Cards still due today (R1-07): recall is reached from here when no topic is left. */
  onStartRecall: () => void;
  startingRecall: boolean;
}

/**
 * Where the session card stands when there is no session (board "States"): all done for today (tomorrow's topic and an
 * optional extra), nothing published yet for the doctor's textbook, or every live topic finished. Cards still due today
 * keep their way in: "Do your N due cards" leads to recall.
 */
export function DayNote({ today, layoutClass, onOpen, onRefresh, onStartRecall, startingRecall }: Props) {
  const status = today.status === 'ready' ? 'doneToday' : today.status;
  const due = today.recall && today.recall.cards > 0 ? today.recall : null;
  const c = due && status === 'doneToday' ? { ...COPY.doneToday, title: "Today's topic is done." } : COPY[status];
  const next = today.next;
  return (
    <View style={[styles.card, layoutClass !== 'phone' && styles.cardLarge]} accessibilityRole="summary">
      <Text style={styles.kicker}>Today's session</Text>
      <Text accessibilityRole="header" style={styles.title}>{c.title}</Text>
      <Text style={styles.body}>{c.body}</Text>
      {due ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: startingRecall }}
          onPress={onStartRecall}
          style={({ pressed }) => [styles.recall, pressed && styles.dim]}
        >
          <Text style={styles.recallText}>
            {startingRecall ? 'Starting…' : `Do your ${due.cards} due ${due.cards === 1 ? 'card' : 'cards'}`}
            <Text style={styles.recallExtra}>{` · ${due.minutes} min`}</Text>
          </Text>
        </Pressable>
      ) : null}
      {next ? <RxLine large={layoutClass !== 'phone'} text={`Tomorrow: ${next.title}, about ${next.minutes} min. Want a head start? It is optional.`} /> : null}
      {next ? (
        <Pressable accessibilityRole="button" onPress={() => onOpen(next.slug)} style={({ pressed }) => [styles.extra, pressed && styles.dim]}>
          <Text style={styles.extraText}>Read tomorrow's topic now</Text>
        </Pressable>
      ) : status === 'doneToday' ? null : (
        <Pressable accessibilityRole="button" onPress={onRefresh} style={({ pressed }) => [styles.extra, pressed && styles.dim]}>
          <Text style={styles.extraText}>Check again</Text>
        </Pressable>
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
  extra: { minHeight: 48, borderRadius: radius.lg, borderWidth: 1, borderColor: color.asideLine, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl, marginTop: space.xs },
  extraText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.onAccent },
  recall: { minHeight: 50, borderRadius: radius.lg, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl, marginTop: space.xs },
  recallText: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.onAccent },
  recallExtra: { fontFamily: font.ui, color: color.onAccentSoft },
  dim: { opacity: 0.85 },
});
