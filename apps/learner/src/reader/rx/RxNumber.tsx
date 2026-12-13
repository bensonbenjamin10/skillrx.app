import { font, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';

/** In a line of text the dot is centred on the words: the web aligns it, the apps nudge it down from the baseline. */
const IN_LINE = Platform.select<ViewStyle>({ web: { verticalAlign: 'middle' } as ViewStyle, default: { transform: [{ translateY: 3 }] } });

/**
 * The number of one of Rx's marks: the same number sits on the line of the note the words came from. It is the first
 * child of the Text it numbers, so the words run on after it and wrap under it (board Rx2AnswerPhone).
 */
export function RxNumber({ n }: { n: number }) {
  const t = useReaderTheme();
  return (
    <>
      <View accessible accessibilityLabel={`Mark ${n}`} style={[styles.dot, IN_LINE, { backgroundColor: t.teal }]}>
        <Text style={[styles.n, { color: t.onAccent }]}>{n}</Text>
      </View>{' '}
    </>
  );
}

const styles = StyleSheet.create({
  dot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.headingBold, fontSize: type.small.size, lineHeight: 14 },
});
