import type { RecallCheck } from '@skillrx/contracts';
import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RX_COPY, type RxTurn, verdictTone } from './rx';

/** Rx's check has something to show: the doctor sent an answer and Rx answered or gave way. */
export const hasVerdict = (t: RxTurn): boolean => (t.phase === 'checked' || t.phase === 'unchecked' || (t.phase === 'checking' && t.again)) && !!t.sent;

/**
 * Above the answer (board RecallChecked): what the doctor wrote and Rx's one line (amber for close and not yet), with
 * the page, which opens the note at the block. When Rx could not check, one quiet line says so, with Check again.
 */
export function RxVerdict({ turn, online, onOpenNote, onCheckAgain }: { turn: RxTurn; online: boolean; onOpenNote: () => void; onCheckAgain: () => void }) {
  if (!hasVerdict(turn)) return null;
  const c: RecallCheck | null = turn.check;
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <Text style={styles.wrote}>
        {`${RX_COPY.youWrote} `}
        <Text style={styles.sent}>{`“${turn.sent}”`}</Text>
      </Text>
      {c ? (
        <View style={styles.row}>
          <Text style={[styles.line, verdictTone(c.verdict) === 'right' ? styles.right : styles.miss]}>{c.line}</Text>
          {c.page ? (
            <Pressable accessibilityRole="link" accessibilityLabel={`${c.page}: open in note`} hitSlop={12} onPress={onOpenNote}>
              <Text style={styles.page}>{c.page}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <View style={styles.row}>
          <Text style={[styles.could, styles.grow]}>{RX_COPY.couldNot}</Text>
          {turn.phase === 'checking' ? (
            <Text style={styles.againText}>{RX_COPY.checking}</Text>
          ) : online ? (
            <Pressable accessibilityRole="button" onPress={onCheckAgain} style={styles.again}>
              <Text style={styles.againText}>{RX_COPY.checkAgain}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm, paddingTop: space.xs },
  wrote: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  sent: { fontFamily: font.uiSemibold, color: color.textSecondary },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  line: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  right: { color: color.tealText },
  miss: { color: color.amberText },
  page: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.tealText, backgroundColor: color.tealTint, borderRadius: 10, paddingVertical: 2, paddingHorizontal: space.sm, overflow: 'hidden' },
  grow: { flex: 1 },
  again: { minHeight: touchTarget, justifyContent: 'center' },
  againText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.teal },
  could: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
