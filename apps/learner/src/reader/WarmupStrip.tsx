import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { ConfidenceButtons } from './ConfidenceButtons';
import { plain } from './model';
import { OptionRow } from './OptionRow';
import { SendProblem } from './SendProblem';
import { useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

/** An option longer than this (characters) does not fit half the column on a phone. */
const LONG_OPTION = 24;

interface Props {
  questions: Question[];
  /** Warm-up answers by question id. */
  answers: Record<string, Answer | undefined>;
  onAnswer: (questionId: string, chosen: OptionKey, confidence: Confidence) => void;
  onRetry: (questionId: string) => void;
}

/**
 * The optional warm-up at the top of a topic (board "Warm-up", canon 07 part 4): up to three questions, "optional · or
 * just scroll". It never blocks, hides or reorders the note, and shows no verdict: results appear only as margin marks
 * beside the blocks that teach them. A topic whose warm-up was done on an earlier visit shows none.
 */
export function WarmupStrip({ questions, answers, onAnswer, onRetry }: Props) {
  const t = useReaderTheme();
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const settled = (q: Question) => answers[q.id]?.status === 'done' || answers[q.id]?.status === 'sending';
  const doneAtOpen = useRef(questions.every(settled));
  if (doneAtOpen.current || questions.length === 0) return null;
  const at = questions.findIndex((q) => !settled(q));
  if (at < 0)
    return (
      <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Text style={[styles.title, { color: t.tealText }]}>Warm-up done</Text>
        <Text style={[styles.hint, { color: t.muted }]}>Your answers are marked in the margin as you read.</Text>
      </View>
    );
  const q = questions[at]!;
  // Two tiles a row only while every option is short; one long option puts them all one to a row (no ragged wraps).
  const oneColumn = q.options.some((o) => plain(o.text).length > LONG_OPTION);
  const a = answers[q.id];
  const choose = (c: Confidence) => {
    if (!picked) return;
    onAnswer(q.id, picked, c);
    setPicked(null);
  };
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]} accessibilityLabel="Warm-up, optional">
      <View style={styles.head}>
        <Text style={[styles.title, { color: t.tealText }]}>Warm-up</Text>
        <View style={styles.dots}>
          {questions.map((x, i) => (
            <View key={x.id} style={[styles.dot, i === at && styles.current, { backgroundColor: i <= at ? t.teal : t.track }]} />
          ))}
        </View>
        <View style={styles.flex} />
        <Text style={[styles.hint, { color: t.muted }]}>optional · or just scroll</Text>
      </View>
      <Rich serif spans={q.stem} style={[styles.stem, { color: t.ink }]} />
      <View style={styles.grid}>
        {q.options.map((o) => (
          <OptionRow
            key={o.key}
            tile
            full={oneColumn}
            k={o.key}
            text={o.text}
            state={(a?.chosen ?? picked) === o.key ? 'picked' : 'idle'}
            onPress={a ? undefined : () => setPicked(o.key)}
          />
        ))}
      </View>
      {a?.status === 'failed' ? <SendProblem onRetry={() => onRetry(q.id)} gone={a.gone} /> : <ConfidenceButtons disabled={!picked} onAnswer={choose} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 4, borderRadius: radius.xl - 2, borderWidth: 1, padding: 14, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 8, height: 6, borderRadius: 3 },
  current: { width: 18 },
  flex: { flex: 1 },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  stem: { fontFamily: font.note, fontSize: type.noteLarge.size, lineHeight: type.noteLarge.line },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
