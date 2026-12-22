import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { boxPad } from './blocks/boxEdge';
import { ConfidenceButtons } from './ConfidenceButtons';
import { ChoiceList } from './ChoiceList';
import { SendProblem } from './SendProblem';
import { useReaderTheme } from './theme';
import { WarmupRow } from './WarmupRow';
import type { Answer } from './useAnswers';
import { QuestionStem } from './QuestionStem';

interface Props {
  questions: Question[];
  /** Warm-up answers by question id. */
  answers: Record<string, Answer | undefined>;
  onAnswer: (questionId: string, chosen: OptionKey, confidence: Confidence) => void;
  onRetry: (questionId: string) => void;
}

/**
 * The optional warm-up at the top of a topic (boards "Warm-up", ReaderPhoneOpen; canon 07 part 4): up to three
 * questions, offered in one row (`WarmupRow`) and asked here once she takes it. It never blocks, hides or reorders the note, and shows no verdict: results appear only as margin marks
 * beside the blocks that teach them. A topic whose warm-up was done on an earlier visit shows none.
 */
export function WarmupStrip({ questions, answers, onAnswer, onRetry }: Props) {
  const t = useReaderTheme();
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const settled = (q: Question) => answers[q.id]?.status === 'done' || answers[q.id]?.status === 'sending';
  const [taken, setTaken] = useState(false);
  const doneAtOpen = useRef(questions.every(settled));
  // On a phone the card runs from margin to margin, into the mark lane, and its words stay on the note's line (board ReaderLayout, rule 1).
  const lane = useReaderLayout().markLane;
  const pad = boxPad(lane, styles.card.borderWidth);
  const edge = pad === undefined ? null : { marginLeft: -lane, paddingHorizontal: pad };
  if (doneAtOpen.current || questions.length === 0) return null;
  const at = questions.findIndex((q) => !settled(q));
  if (at < 0)
    return (
      <View style={[styles.card, edge, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Text style={[styles.title, { color: t.tealText }]}>Warm-up done</Text>
        <Text style={[styles.hint, { color: t.muted }]}>Your answers are marked in the margin as you read.</Text>
      </View>
    );
  if (!taken) return <WarmupRow count={questions.filter((q) => !settled(q)).length} onOpen={() => setTaken(true)} />;
  const q = questions[at]!;
  const a = answers[q.id];
  const choose = (c: Confidence) => {
    if (!picked) return;
    onAnswer(q.id, picked, c);
    setPicked(null);
  };
  return (
    <View style={[styles.card, edge, { backgroundColor: t.surface, borderColor: t.border }]} accessibilityLabel="Warm-up, optional">
      <View style={styles.head}>
        <Text style={[styles.title, { color: t.tealText }]}>{questions.length > 1 ? `Warm-up, ${at + 1} of ${questions.length}` : 'Warm-up'}</Text>
        <View style={styles.flex} />
        <Text style={[styles.hint, { color: t.muted }]}>Optional</Text>
      </View>
      <QuestionStem spans={q.stem} />
      <ChoiceList options={q.options} stateOf={(k) => ((a?.chosen ?? picked) === k ? 'picked' : 'idle')} onPick={a ? undefined : setPicked} />
      {a?.status === 'failed' ? <SendProblem onRetry={() => onRetry(q.id)} gone={a.gone} /> : <ConfidenceButtons key={q.id} needsPick={!picked} onAnswer={choose} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 4, borderRadius: radius.xl - 2, borderWidth: 1, padding: 14, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  flex: { flex: 1 },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
