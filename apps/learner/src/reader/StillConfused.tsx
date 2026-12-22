import type { Question } from '@skillrx/contracts';
import { font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { focusOn, NO_RING, TAKES_FOCUS } from './focusOn';
import { readerButtons, useReaderTheme } from './theme';

type Cards = NonNullable<Question['stillConfused']>;

/**
 * "Still confused?" (canon 07 part 5): after two misses on a question, its short lesson, a card at a time, then back
 * to the same place in the note.
 */
export function StillConfused({ cards, onDone }: { cards: Cards; onDone: () => void }) {
  const t = useReaderTheme();
  const [i, setI] = useState(0);
  // The link that opened it is gone, and each step changes the card: the keyboard and the screen reader go to its title.
  const title = useRef<ComponentRef<typeof Text>>(null);
  useEffect(() => focusOn(title.current), [i]);
  const card = cards[i]!;
  const last = i === cards.length - 1;
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
      <Text style={[styles.count, { color: t.muted }]}>{`${i + 1} of ${cards.length}`}</Text>
      <Text ref={title} {...TAKES_FOCUS} style={[styles.title, NO_RING, { color: t.ink }]}>{card.title}</Text>
      <Rich serif spans={card.body} style={[styles.body, { color: t.body }]} />
      <View style={styles.row}>
        {i > 0 ? (
          <Button variant="link" label="Back" onPress={() => setI(i - 1)} colors={readerButtons(t)} />
        ) : <View />}
        <Button size="md" label={last ? 'Back to the note' : 'Next'} onPress={() => (last ? onDone() : setI(i + 1))} colors={readerButtons(t)} style={styles.next} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: 14, gap: 8 },
  count: { fontFamily: font.ui, fontSize: type.small.size },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  body: { fontFamily: font.note, fontSize: type.body.size, lineHeight: type.body.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  next: { flex: 1, marginLeft: space.md },
});
