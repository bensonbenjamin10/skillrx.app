import type { RxAnswer } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { partInWords } from './conversation';
import { RxCompare } from './RxCompare';
import { RxNumber } from './RxNumber';

/**
 * Rx's answer (board Rx2AnswerPhone): one bold lead line, then its typed parts in the order Rx gave them. `numbers`:
 * the marks' numbers are drawn (not when the note changed under the answer: they point at lines that moved). A number
 * whose mark is drawn in the note (`onNumber` returns a tap for it) can be tapped: Rx shows that mark. A part that
 * points at the note's picture or video is said in words here.
 */
export function RxAnswerBody({ answer, numbers, onNumber }: { answer: RxAnswer; numbers: boolean; onNumber?: (n: number) => (() => void) | undefined }) {
  const t = useReaderTheme();
  const body = [styles.text, { color: t.secondary }];
  return (
    <View style={styles.wrap}>
      <Text style={[styles.lead, { color: t.ink }]}>{answer.lead}</Text>
      {answer.parts.map((p, i) => {
        if (p.type === 'compare') return <RxCompare key={i} part={p} numbers={numbers} onNumber={onNumber} />;
        if (p.type === 'point')
          return (
            <Text key={i} style={body}>
              {numbers && p.mark ? <RxNumber n={p.mark} onPress={onNumber?.(p.mark)} /> : null}
              {numbers && p.mark ? ' ' : null}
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
