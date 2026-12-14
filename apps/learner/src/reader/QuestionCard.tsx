import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useBoxPad } from './blocks/useBoxPad';
import { ConfidenceButtons } from './ConfidenceButtons';
import { ChoiceList } from './ChoiceList';
import { optionState } from './options';
import { SendProblem } from './SendProblem';
import { useReaderTheme } from './theme';
import type { Answer } from './useAnswers';
import { QuestionStem } from './QuestionStem';

interface Props {
  question: Question;
  answer: Answer | undefined;
  /** The doctor missed this in the warm-up: it comes back here, after the block that teaches it (canon 07 part 4). */
  backFromWarmup: boolean;
  /** The doctor answered this in the warm-up (right or wrong): the repeat says so, so it never reads as a duplicate (A3-20). */
  seenInWarmup?: boolean;
  onAnswer: (chosen: OptionKey, confidence: Confidence) => void;
  onRetry: () => void;
  onExplain: () => void;
  /** Its answer was shown while listening (Show answer): closed for answering in this visit, nothing recorded (review M2). */
  locked?: boolean;
}

/**
 * A quick check inside the note (boards "Taster", "Reader, tablet"): pick an option, say Sure or Guessing, and the
 * server's verdict colours the options and opens the explanation.
 */
export function QuestionCard({ question: q, answer, backFromWarmup, seenInWarmup = false, onAnswer, onRetry, onExplain, locked = false }: Props) {
  const t = useReaderTheme();
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const done = answer?.status === 'done';
  const open = !answer && !locked;
  // On a phone the card runs from margin to margin and its words stay on the note's line (board ReaderLayout, rule 1).
  const pad = useBoxPad(styles.card.borderWidth);
  return (
    <View style={[styles.card, pad === undefined ? null : { paddingHorizontal: pad }, { borderColor: t.tealLine, backgroundColor: t.check }]}>
      <View style={styles.head}>
        <Text style={[styles.label, { color: t.tealText }]}>{backFromWarmup ? 'Quick check · back from your warm-up' : seenInWarmup ? 'Warm-up again · see if it stuck' : 'Quick check'}</Text>
        {done ? <Text style={[styles.note, { color: t.muted }]}>{answer.confidence === 'sure' ? 'You were sure' : 'You were guessing'}</Text> : null}
      </View>
      <QuestionStem spans={q.stem} />
      <ChoiceList options={q.options} stateOf={(k) => optionState(k, answer, picked, q.correct)} onPick={open ? setPicked : undefined} />
      {open && picked ? <ConfidenceButtons onAnswer={(c) => onAnswer(picked, c)} /> : null}
      {locked && !answer ? <Text style={[styles.note, { color: t.muted }]}>{`Answer shown while listening: ${q.correct}.`}</Text> : null}
      {answer?.status === 'sending' ? <Text style={[styles.note, { color: t.muted }]}>Checking your answer…</Text> : null}
      {answer?.status === 'failed' ? <SendProblem onRetry={onRetry} gone={answer.gone} /> : null}
      {done ? (
        <Pressable accessibilityRole="button" onPress={onExplain} style={styles.link}>
          <Text style={[styles.linkText, { color: t.tealText }]}>{'See why it’s ' + (answer.correctOption ?? q.correct)}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.xl - 2, paddingVertical: 12, paddingHorizontal: 16, gap: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  label: { flexShrink: 1, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
});
