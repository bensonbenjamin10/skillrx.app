import type { Question } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { useReaderTheme } from './theme';

type Cards = NonNullable<Question['stillConfused']>;

/**
 * "Still confused?" (canon 07 part 5): after two misses on a question, its short lesson, a card at a time, then back
 * to the same place in the note.
 */
export function StillConfused({ cards, onDone }: { cards: Cards; onDone: () => void }) {
  const t = useReaderTheme();
  const [i, setI] = useState(0);
  const card = cards[i]!;
  const last = i === cards.length - 1;
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
      <Text style={[styles.count, { color: t.muted }]}>{`${i + 1} of ${cards.length}`}</Text>
      <Text style={[styles.title, { color: t.ink }]}>{card.title}</Text>
      <Rich serif spans={card.body} style={[styles.body, { color: t.body }]} />
      <View style={styles.row}>
        {i > 0 ? (
          <Pressable accessibilityRole="button" onPress={() => setI(i - 1)} style={styles.link}>
            <Text style={[styles.linkText, { color: t.tealText }]}>Back</Text>
          </Pressable>
        ) : <View />}
        <Pressable
          accessibilityRole="button"
          onPress={() => (last ? onDone() : setI(i + 1))}
          style={({ pressed }) => [styles.next, { backgroundColor: t.teal }, pressed && styles.dim]}
        >
          <Text style={[styles.nextText, { color: t.onAccent }]}>{last ? 'Back to the note' : 'Next'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: 14, gap: 8 },
  count: { fontFamily: font.ui, fontSize: type.small.size },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line },
  body: { fontFamily: font.note, fontSize: type.body.size, lineHeight: type.body.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { minHeight: touchTarget, justifyContent: 'center' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  next: { minHeight: touchTarget, paddingHorizontal: 18, borderRadius: radius.md, justifyContent: 'center' },
  nextText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  dim: { opacity: 0.85 },
});
