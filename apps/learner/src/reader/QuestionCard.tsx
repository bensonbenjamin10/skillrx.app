import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { ConfidenceButtons } from './ConfidenceButtons';
import { OptionRow } from './OptionRow';
import { optionState } from './options';
import { SendProblem } from './SendProblem';
import { useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer | undefined;
  /** The doctor missed this in the warm-up: it comes back here, after the block that teaches it (canon 07 part 4). */
  backFromWarmup: boolean;
  onAnswer: (chosen: OptionKey, confidence: Confidence) => void;
  onRetry: () => void;
  onExplain: () => void;
}

/**
 * A quick check inside the note (boards "Taster", "Reader, tablet"): pick an option, say Sure or Guessing, and the
 * server's verdict colours the options and opens the explanation.
 */
export function QuestionCard({ question: q, answer, backFromWarmup, onAnswer, onRetry, onExplain }: Props) {
  const t = useReaderTheme();
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const done = answer?.status === 'done';
  const open = !answer;
  return (
    <View style={[styles.card, { borderColor: t.tealLine, backgroundColor: t.check }]}>
      <View style={styles.head}>
        <Text style={[styles.label, { color: t.tealText }]}>{backFromWarmup ? 'QUICK CHECK · BACK FROM YOUR WARM-UP' : 'QUICK CHECK'}</Text>
        {done ? <Text style={[styles.note, { color: t.muted }]}>{answer.confidence === 'sure' ? 'You were Sure' : 'You were guessing'}</Text> : null}
      </View>
      <Rich spans={q.stem} style={[styles.stem, { color: t.ink }]} />
      <View style={styles.options}>
        {q.options.map((o) => (
          <OptionRow key={o.key} k={o.key} text={o.text} state={optionState(o.key, answer, picked, q.correct)} onPress={open ? () => setPicked(o.key) : undefined} />
        ))}
      </View>
      {open && picked ? <ConfidenceButtons onAnswer={(c) => onAnswer(picked, c)} /> : null}
      {answer?.status === 'sending' ? <Text style={[styles.note, { color: t.muted }]}>Checking your answer…</Text> : null}
      {answer?.status === 'failed' ? <SendProblem onRetry={onRetry} gone={answer.gone} /> : null}
      {done ? (
        <Pressable accessibilityRole="button" onPress={onExplain} style={styles.link}>
          <Text style={[styles.linkText, { color: t.tealText }]}>{answer.correct ? 'See why' : 'See why it’s ' + (answer.correctOption ?? q.correct)}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.xl - 2, paddingVertical: 12, paddingHorizontal: 16, gap: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  label: { flexShrink: 1, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.5 },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  stem: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  options: { gap: 6 },
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
});
