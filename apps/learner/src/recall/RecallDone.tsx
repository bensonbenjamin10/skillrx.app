import type { ComponentRef } from 'react';
import { color, font, radius, space } from '@skillrx/tokens';
import { StatePanel } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { waitingRatings } from './copy';
import { FOCUSABLE_ON_WEB, NO_FOCUS_RING, useFocusWhen } from './focus';
import type { DoneSummary } from './model';

interface Props {
  done: DoneSummary;
  /** Every card the doctor has (GET /v1/cards/count), when it has loaded. */
  cardsInAll: number | null;
  /** Ratings still waiting on the device to be sent. */
  waiting: number;
  wide: boolean;
  /** Focus goes to the title as the screen opens after the last rating (the rating buttons are gone). */
  focus: boolean;
  /** Sends the waiting ratings now. */
  onResend: () => void;
}

/**
 * Recall done (board "Recall done"): what came back, the cards asked again at the end of the session, every card the
 * doctor has, Rx's line about the card that moved furthest, and where cards come from. The way on (today's topic, or
 * back to Today) is `RecallDoneActions`.
 */
export function RecallDone({ done, cardsInAll, waiting, wide, focus, onResend }: Props) {
  const title = useFocusWhen<ComponentRef<typeof Text>>(focus);
  // Nothing rated in today's session (every card held back): only the cards in all.
  const tiles = [
    done.cards ? { value: String(done.remembered), label: 'remembered' } : null,
    done.cards ? { value: String(done.forgot), label: 'asked again' } : null,
    { value: cardsInAll === null ? '–' : String(cardsInAll), label: 'cards in all' },
  ].filter((t) => t !== null);
  return (
    <View style={[styles.box, wide && styles.boxWide]}>
      <View style={styles.head}>
        <Text ref={title} accessibilityRole="header" {...FOCUSABLE_ON_WEB} style={[styles.title, NO_FOCUS_RING]}>Recall done.</Text>
        <Text style={styles.line}>{done.line}</Text>
      </View>
      <View style={styles.row}>
        {tiles.map((t) => (
          <View key={t.label} style={styles.tile} accessibilityLabel={`${t.value} ${t.label}`}>
            <Text style={styles.value}>{t.value}</Text>
            <Text style={styles.label}>{t.label}</Text>
          </View>
        ))}
      </View>
      {done.rx ? (
        <View style={styles.rx}>
          <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
          <Text style={styles.rxText}>{done.rx}</Text>
        </View>
      ) : null}
      {waiting > 0 ? (
        <StatePanel announce="status" title={waitingRatings(waiting)} body="They're kept on this device and sent by themselves; nothing is lost." actions={[{ label: 'Try again', onPress: onResend, kind: 'quiet' }]} />
      ) : null}
      <Text style={styles.where}>
        Where cards come from: pearls, mnemonics and traps in each note you finish, and every quick check you missed or guessed. Nothing to make by hand.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: 48, gap: 14 },
  boxWide: { paddingTop: space.xxxl },
  head: { gap: space.sm, paddingHorizontal: space.xs, marginBottom: 10 },
  title: { fontFamily: font.headingBold, fontSize: 30, lineHeight: 36, color: color.ink },
  line: { fontFamily: font.ui, fontSize: 16, lineHeight: 23, color: color.textSecondary },
  row: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, padding: 14 },
  value: { fontFamily: font.headingBold, fontSize: 26, color: color.ink },
  label: { fontFamily: font.ui, fontSize: 13, color: color.muted },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, padding: 14 },
  mark: { width: 22, height: 22, borderRadius: 7, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: font.headingBold, fontSize: 9, color: color.onAccent },
  rxText: { flex: 1, fontFamily: font.ui, fontSize: 14, lineHeight: 20, color: color.textSecondary },
  where: { fontFamily: font.ui, fontSize: 13, lineHeight: 19, color: color.muted, paddingHorizontal: space.xs },
});
