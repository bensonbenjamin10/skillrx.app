import type { UpdateQuestion } from '@skillrx/contracts';
import { font, readerTheme, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Box } from '../article/Box';
import { momentWords } from '../words';

const t = readerTheme.paper;

/** "Questions from doctors" (board ArticlePhone): what was asked and answered, the doctor's own still waiting, and the way to ask. */
export function QuestionsBox({ questions, onAsk, onTakeBack }: { questions: readonly UpdateQuestion[]; onAsk: () => void; onTakeBack: (id: string) => void }) {
  return (
    <Box title="Questions from doctors">
      <Text style={styles.intro}>Rx answers at once. What it cannot answer goes to a reviewing doctor, whose answer stands here for everyone.</Text>
      {questions.map((q) => (
        <View key={q.id} style={styles.question}>
          <Text style={styles.words}>{q.words}</Text>
          {q.answer ? (
            <>
              <Text style={styles.answer}>{q.answer.words}</Text>
              <Text style={styles.small}>{`Answered by ${q.answer.by}, ${momentWords(q.answer.at)}`}</Text>
            </>
          ) : (
            <Text style={styles.small}>{q.closed ? 'A reviewing doctor read this and could not answer it here. Only you can see it.' : 'Waiting for a reviewing doctor. Only you can see this until then.'}</Text>
          )}
          {q.mine ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Take back your question: ${q.words}`} onPress={() => onTakeBack(q.id)} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
              <Text style={styles.backText}>Take back your question</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
      <View style={styles.foot}>
        <Button label="Ask about this update" variant="secondary" onPress={onAsk} style={styles.ask} />
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: 16, paddingBottom: 12, fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: t.secondary },
  question: { gap: 6, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: t.border },
  words: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: t.ink },
  answer: { fontFamily: font.note, fontSize: type.aside.size, lineHeight: type.aside.line, color: t.body },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: t.muted },
  back: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  backText: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: t.tealText },
  pressed: { opacity: 0.6 },
  foot: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4 },
  ask: { borderColor: t.teal, borderWidth: 1.5 },
});
