import type { RxAnswer } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { partInWords } from './conversation';
import { RxCompare } from './RxCompare';
import { RxNumber } from './RxNumber';

/**
 * Rx's answer (board Rx2AnswerPhone): one bold lead line, then its typed parts in the order Rx gave them. `numbers`:
 * the marks' numbers are drawn (not when the note changed under the answer: they point at lines that moved). A part
 * that points at the note's picture or video is said in words here.
 */
export function RxAnswerBody({ answer, numbers }: { answer: RxAnswer; numbers: boolean }) {
  const t = useReaderTheme();
  const body = [styles.text, { color: t.secondary }];
  return (
    <View style={styles.wrap}>
      <Text style={[styles.lead, { color: t.ink }]}>{answer.lead}</Text>
      {answer.parts.map((p, i) => {
        if (p.type === 'compare') return <RxCompare key={i} part={p} numbers={numbers} />;
        if (p.type === 'point')
          return (
            <Text key={i} style={body}>
              {numbers && p.mark ? <RxNumber n={p.mark} /> : null}
              {p.text}
            </Text>
          );
        return <Text key={i} style={body}>{p.type === 'text' ? p.text : partInWords(p)}</Text>;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  lead: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 24 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 23 },
});
