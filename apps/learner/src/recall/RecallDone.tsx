import type { ComponentRef, ReactNode } from 'react';
import { color, font, radius, space, type } from '@skillrx/tokens';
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
  /** Rx's line on today's slips and what to re-read (board RecallDone2), under the tiles once it has come. */
  slips?: ReactNode;
}

/**
 * Recall done (board "Recall done", revision 2): what came back over the whole session ("All 6 came back. Colonoscopy
 * took a second try, so it's back tomorrow."), first try / second try / every card the doctor has, Rx's line about the
 * card that moved furthest, and that recall is free. The way on (today's topic, or
 * back to Today) is `RecallDoneActions`.
 */
export function RecallDone({ done, cardsInAll, waiting, wide, focus, onResend, slips = null }: Props) {
  const title = useFocusWhen<ComponentRef<typeof Text>>(focus);
  // Nothing rated in today's session (every card held back): only the cards in all.
  const tiles = [
    done.cards ? { value: String(done.firstTry), label: 'first try' } : null,
    done.cards ? { value: String(done.secondTry), label: 'second try' } : null,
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
      {slips}
      {waiting > 0 ? (
        <StatePanel announce="status" title={waitingRatings(waiting)} body="They're kept on this device and sent by themselves; nothing is lost." actions={[{ label: 'Try again', onPress: onResend, kind: 'quiet' }]} />
      ) : null}
      <Text style={styles.where}>Recall never uses your reading minutes.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: 48, gap: 14 },
  boxWide: { paddingTop: space.xxxl },
  head: { gap: space.sm, paddingHorizontal: space.xs, marginBottom: 10 },
  title: { fontFamily: font.headingBold, fontSize: type.display.size, lineHeight: type.display.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  row: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, padding: 14 },
  value: { fontFamily: font.headingBold, fontSize: type.title.size, color: color.ink },
  label: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, padding: 14 },
  mark: { width: 22, height: 22, borderRadius: 7, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: font.headingBold, fontSize: type.small.size, color: color.onAccent },
  rxText: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  where: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, paddingHorizontal: space.xs },
});
