import type { Confidence, OptionKey, Question } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ConfidenceButtons } from './ConfidenceButtons';
import { optionState } from './options';
import { QuestionBand } from './QuestionBand';
import { QuestionVerdict } from './QuestionVerdict';
import { checkOption } from './rx/checks';
import { SendProblem } from './SendProblem';
import { useGrown } from './textSize';
import { readerButtons, useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer | undefined;
  misses: number;
  /** The doctor missed this in the warm-up: it comes back here, after the block that teaches it (canon 07 part 4). */
  backFromWarmup: boolean;
  /** The doctor answered this in the warm-up (right or wrong): the repeat says so, so it never reads as a duplicate (A3-20). */
  seenInWarmup?: boolean;
  onAnswer: (chosen: OptionKey, confidence: Confidence) => void;
  onRetry: () => void;
  /** Opens the fuller explanation: why her pick felt right, the clue, all the options, the references. */
  onExplain: () => void;
  /** Its answer was shown while listening (Show answer): closed for answering in this visit, nothing recorded (review M2). */
  locked?: boolean;
  /** Answered from Ask Rx's "Check me", where a wrong pick is not told the answer: nor is it here, until she asks. */
  held?: boolean;
}

/**
 * A quick check inside the note (ADR-0035 §7): pick an option, say Sure or Guessing, and the server's verdict and the
 * reason show under the options. Nothing opens over the note.
 */
export function QuestionCard({ question: q, answer, misses, backFromWarmup, seenInWarmup = false, onAnswer, onRetry, onExplain, locked = false, held = false }: Props) {
  const t = useReaderTheme();
  const grow = useGrown();
  const [picked, setPicked] = useState<OptionKey | null>(null);
  // The verdict takes the keyboard only when it answers her tap here: not one sent by itself later, or spoken in Listen.
  const tapped = useRef(false);
  if (answer?.status === 'failed') tapped.current = false;
  const send = (go: () => void) => {
    tapped.current = true;
    go();
  };
  const [shown, setShown] = useState<string | null>(null);
  // The verdict has used it (its own effect runs first): the next one is another tap's.
  useEffect(() => {
    if (answer?.status === 'done') tapped.current = false;
  }, [answer?.status, shown]);
  const kept = held && answer?.status === 'done' && !answer.correct && shown !== answer.attemptId;
  const open = !answer && !locked;
  const quiet = grow([styles.note, { color: t.muted }]);
  const label = backFromWarmup ? 'Quick check, back from your warm-up' : seenInWarmup ? 'Warm-up again, to see if it stuck' : 'Quick check';
  const foot =
    kept ? (
      <View style={styles.kept}>
        <Text style={quiet}>You answered this in Check me.</Text>
        <Button variant="link" label="See the answer" onPress={() => (setShown(answer.attemptId), (tapped.current = true))} colors={readerButtons(t)} style={styles.link} />
      </View>
    )
    : answer?.status === 'done' ? <QuestionVerdict question={q} answer={answer as Answer & { status: 'done' }} misses={misses} fresh={tapped.current} onMore={onExplain} />
    : answer?.status === 'failed' ? <SendProblem onRetry={() => send(onRetry)} gone={answer.gone} />
    : answer ? <Text style={[quiet, styles.sending]}>Checking your answer…</Text>
    : locked ? <Text style={quiet}>{`Answer shown while listening: ${q.correct}.`}</Text>
    : picked ? <ConfidenceButtons onAnswer={(c) => send(() => onAnswer(picked, c))} />
    : null;
  return (
    <QuestionBand label={label} stem={q.stem} options={q.options} stateOf={(k) => (kept ? checkOption('wrong', k, answer, null, q.correct) : optionState(k, answer, picked, q.correct))} onPick={open ? setPicked : undefined}>
      {foot}
    </QuestionBand>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  kept: { marginBottom: -8 },
  link: { alignSelf: 'flex-start', marginLeft: -8 },
  // As tall as the buttons it takes the place of, so the note under it does not jump while the answer is sent.
  sending: { minHeight: 73 },
});
