import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/** The doctor's side of the conversation: what they asked, or the suggestion they tapped. */
export function RxSaid({ text }: { text: string }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.asked, { backgroundColor: t.ink }]}>
      <Text style={[styles.question, { color: t.page }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  asked: { alignSelf: 'flex-end', maxWidth: '84%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.card, borderBottomRightRadius: 4 },
  question: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
});
