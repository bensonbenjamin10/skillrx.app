import { color, font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { RX_COPY } from './rx';

/** Beside the card on the web (board "Recall, web"): what today's recall is, and that it is free. */
export function RecallNote({ cards, minutes }: { cards: number; minutes: number }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Today's recall</Text>
      <Text style={styles.body}>
        {`${cards} ${cards === 1 ? 'card' : 'cards'} · misses and guesses first, then cards due today. About ${Math.max(1, minutes)} ${minutes > 1 ? 'minutes' : 'minute'}. Free: recall never uses your reading minutes.`}
      </Text>
      <Text style={[styles.title, styles.second]}>{RX_COPY.sideTitle}</Text>
      <Text style={styles.body}>{RX_COPY.side}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 12 },
  title: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.ink },
  second: { marginTop: 8 },
  body: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
