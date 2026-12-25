import type { UpdateBlock } from '@skillrx/contracts';
import { color, drawing, font, radius, readerTheme, type, updateType } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSpoken } from '../useSpoken';

const t = readerTheme.paper;

/** One question on what was just read. It is answered here and kept nowhere; another choice can be tried. */
export function CheckCard({ block }: { block: Extract<UpdateBlock, { type: 'check' }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === block.right;
  const says = picked === null ? null : `${right ? 'Right.' : 'Not quite.'} ${block.why}`;
  useSpoken(says);
  return (
    <View style={styles.card}>
      <Text style={styles.head}>Quick check</Text>
      <Text style={styles.question}>{block.question}</Text>
      {block.options.map((o, i) => {
        const on = picked === i;
        // The right one shows once any is chosen.
        const good = picked !== null && i === block.right;
        const word = good ? 'Right answer' : on ? 'Your answer' : null;
        return (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={word ? `${o}. ${word}` : o} accessibilityState={{ selected: on }} onPress={() => setPicked(i)} style={({ pressed }) => [styles.option, good ? styles.good : on ? styles.bad : null, pressed && styles.pressed]}>
            <Text style={[styles.text, good && styles.goodText]}>{o}</Text>
            {word ? <Text style={[styles.word, good ? styles.goodText : styles.badText]}>{word}</Text> : null}
          </Pressable>
        );
      })}
      <Text accessibilityLiveRegion="polite" style={says ? styles.why : styles.none}>{says ?? ''}</Text>
    </View>
  );
}

const small = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  card: { backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: radius.card, padding: 16, gap: 10 },
  head: { fontFamily: font.uiSemibold, ...small, color: t.tealText },
  question: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 23, color: t.ink },
  option: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md, borderWidth: 1.5, borderColor: color.chevron, justifyContent: 'center' },
  good: { backgroundColor: t.tealTint, borderColor: t.teal },
  bad: { borderColor: drawing.crimson },
  text: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink },
  goodText: { color: t.tealText },
  badText: { color: drawing.crimson },
  word: { fontFamily: font.uiSemibold, ...small },
  why: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: t.secondary },
  none: { height: 0 },
  pressed: { opacity: 0.8 },
});
