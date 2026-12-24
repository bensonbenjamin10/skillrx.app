import type { Question } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { focusOn, NO_RING, TAKES_FOCUS } from './focusOn';
import { moreLink, verdictLine } from './options';
import { StillConfused } from './StillConfused';
import { useGrown } from './textSize';
import { readerButtons, useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer & { status: 'done' };
  /** Wrong answers on this question so far (the server's count). Two or more offers "Still confused?". */
  misses: number;
  /** The verdict has just come, in answer to her tap: the keyboard and the screen reader go to it, since the button tapped is gone. */
  fresh: boolean;
  /** Opens the rest; null where it stands in the margin beside the question. */
  onMore: (() => void) | null;
}

/**
 * What came of her answer, in the note under the options (boards ReaderPhoneAnswered, ReaderSideAnswered; ADR-0035 §7):
 * the verdict, why the answer is right, and a link to the rest where the margin does not hold it. After two misses the short lesson is offered here too.
 */
export function QuestionVerdict({ question: q, answer, misses, fresh, onMore }: Props) {
  const t = useReaderTheme();
  const grow = useGrown();
  const correct = !!answer.correct;
  const size = useReaderLayout().layoutClass === 'phone' ? type.body : type.note;
  const [lesson, setLesson] = useState(false);
  const confused = !correct && misses >= 2 && !!q.stillConfused?.length;
  const head = useRef<ComponentRef<typeof Text>>(null);
  // As the verdict comes, and as the short lesson goes, the button she tapped is gone: the keyboard goes to the heading.
  const moves = useRef(fresh);
  useEffect(() => {
    if (moves.current && !lesson) focusOn(head.current);
    moves.current = true;
  }, [lesson]);
  return (
    <View style={styles.root}>
      <Text ref={head} {...TAKES_FOCUS} accessibilityRole="header" style={[grow([styles.verdict, { color: t.ink }]), NO_RING]}>{verdictLine(correct, answer.correctOption ?? q.correct)}</Text>
      <Rich spans={q.explanation.whyRight} style={{ fontFamily: font.ui, fontSize: size.size, lineHeight: size.line, color: t.body }} />
      {lesson && q.stillConfused ? (
        <StillConfused cards={q.stillConfused} onDone={() => setLesson(false)} />
      ) : !onMore && !confused ? null : (
        <View style={styles.links}>
          {onMore ? <Button variant="link" label={moreLink(correct, answer.chosen, !!answer.others)} onPress={onMore} colors={readerButtons(t)} /> : null}
          {confused ? <Button variant="link" label="Still confused?" onPress={() => setLesson(true)} colors={readerButtons(t)} /> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 4 },
  verdict: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line },
  // A link's words start on the band's line; its own side padding stands outside it.
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, marginHorizontal: -8, marginBottom: -8 },
});
