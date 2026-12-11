import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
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
      {/* The shared link style (round 2, C "Links"), not a grey underline of its own. */}
      <View style={styles.report}>
        <Button
          variant="link"
          label={turn.reported ? RX_COPY.reported : RX_COPY.reportCheck}
          accessibilityLabel={turn.reported ? 'Check reported' : "Report this check: something in Rx's check looks wrong"}
          disabled={turn.reported}
          onPress={onReport}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm, paddingTop: space.xs },
  why: { backgroundColor: color.amberTint, borderRadius: radius.md, padding: space.md, gap: 4 },
  whyLabel: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.amberText },
  whyText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  report: { alignSelf: 'flex-start', marginLeft: -space.sm },
});
