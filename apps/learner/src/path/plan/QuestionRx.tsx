import { WEEKS_MAX_ENTRIES } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { StatusStrip } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { RxBox } from './RxBox';

interface Props {
  line: string | null;
  working: boolean;
  failed: string | null;
  onRetry: () => void;
  /** The days picked need more entries than a body may hold (L1). */
  tooMany: boolean;
}

/**
 * What a question's answer would do, under its choices (boards PlanAsk*): Rx's sentence from the preview, a strip when
 * the preview failed, or the line on too many runs. On a tablet and the web it sits outside the part that scrolls, just
 * above the buttons, so she reads it before Next (design pass, 14 Dec).
 */
export function QuestionRx({ line, working, failed, onRetry, tooMany }: Props) {
  if (!tooMany && !failed && !line && !working) return null;
  return (
    <View style={styles.root}>
      {tooMany ? <Text style={styles.sub}>{`That is more than Rx can set at once. Pick days that sit together, at most ${WEEKS_MAX_ENTRIES} runs.`}</Text> : null}
      {failed ? <StatusStrip text={failed} action={{ label: 'Try again', onPress: onRetry }} /> : null}
      {!failed && (line || working) ? <RxBox text={line} working={working} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.lg },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
