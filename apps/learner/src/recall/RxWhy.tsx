import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RX_COPY, type RxTurn } from './rx';
import { hasVerdict } from './RxVerdict';

/** Under the answer: "why it slips for you" from the doctor's own history, and reporting the check. */
export function RxWhy({ turn, onReport }: { turn: RxTurn; onReport: () => void }) {
  const c = turn.check;
  if (!hasVerdict(turn) || !c) return null;
  return (
    <View style={styles.box}>
      {c.whySlips ? (
        <View style={styles.why}>
          <Text style={styles.whyLabel}>{RX_COPY.whySlips}</Text>
          <Text style={styles.whyText}>{c.whySlips}</Text>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={turn.reported ? 'Check reported' : "Report this check: something in Rx's check looks wrong"}
        accessibilityState={{ disabled: turn.reported }}
        disabled={turn.reported}
        onPress={onReport}
        style={styles.report}
      >
        <Text style={[styles.reportText, turn.reported && styles.reportedText]}>{turn.reported ? RX_COPY.reported : RX_COPY.reportCheck}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm, paddingTop: space.xs },
  why: { backgroundColor: color.amberTint, borderRadius: radius.md, padding: space.md, gap: 4 },
  whyLabel: { fontFamily: font.uiSemibold, fontSize: type.small.size, letterSpacing: 0.5, color: color.amberText },
  whyText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  report: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  reportText: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted, textDecorationLine: 'underline' },
  reportedText: { textDecorationLine: 'none' },
});
