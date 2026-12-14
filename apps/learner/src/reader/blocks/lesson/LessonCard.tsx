import type { LessonRun } from '@skillrx/contracts';
import { Button, ButtonRow } from '@skillrx/ui';
import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../../theme';
import { useBoxPad } from '../useBoxPad';
import { PageRef } from '../PageRef';
import { Rich } from '../Rich';
import { doneLine, resumeAt, type Lesson } from './lessonModel';

interface Props {
  lesson: Lesson;
  run: LessonRun | undefined;
  pageRef: string | null;
  asText: boolean;
  onText: (open: boolean) => void;
  onStart: () => void;
  onResume: () => void;
  onKeepReading: () => void;
}

/**
 * The lesson at rest in the note (board LessonStates): never started (Read as text · Start), stopped part way (Read as
 * text · Resume, at the step it stopped on), done (how it went, Run again · Keep reading), or read as text (its
 * `fallback`, Hide text · Start). A lesson with no steps this app can draw (a step kind from a later version) is text only.
 */
export function LessonCard({ lesson, run, pageRef, asText, onText, onStart, onResume, onKeepReading }: Props) {
  const t = useReaderTheme();
  const pad = useBoxPad(styles.card.borderWidth);
  const c = readerButtons(t);
  const drawable = lesson.steps.length > 0;
  const partWay = drawable && !!run && !run.finishedAt && Object.keys(run.outcomes).length > 0;
  const done = drawable && !!run?.finishedAt;
  const kicker =
    asText || !drawable
      ? 'as text'
      : done
        ? 'done'
        : partWay
          ? `step ${resumeAt(lesson.steps, run) + 1} of ${lesson.steps.length}`
          : `about ${lesson.minutes} min`;
  const text = { fontFamily: font.note, fontSize: type.body.size, lineHeight: type.body.line, color: t.body };
  const start = (
    <Button
      key="start"
      label={done ? 'Run again' : partWay ? 'Resume' : 'Start'}
      colors={c}
      size="md"
      variant={done ? 'secondary' : 'primary'}
      onPress={partWay ? onResume : onStart}
    />
  );
  return (
    <View style={[styles.card, pad === undefined ? null : { paddingHorizontal: pad }, { borderColor: t.border, backgroundColor: t.surface }]}>
      <Text style={[styles.kicker, { color: t.muted }]}>
        Active lesson · {kicker}
        <PageRef label={pageRef} />
      </Text>
      <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>
        {lesson.title}
      </Text>
      {asText || !drawable ? (
        <Rich serif spans={lesson.fallback} style={text} />
      ) : (
        <Text style={[styles.intro, { color: t.secondary }]}>{done ? doneLine(lesson.steps, run!.outcomes) : lesson.intro}</Text>
      )}
      {!drawable ? null : asText ? (
        <ButtonRow>{[<Button key="hide" label="Hide text" variant="secondary" colors={c} size="md" onPress={() => onText(false)} />, start]}</ButtonRow>
      ) : done ? (
        <View style={styles.doneActions}>
          <ButtonRow>{[start, <Button key="on" label="Keep reading" colors={c} size="md" onPress={onKeepReading} />]}</ButtonRow>
          <Button label="Read as text" variant="link" colors={c} onPress={() => onText(true)} />
        </View>
      ) : (
        <ButtonRow>{[<Button key="text" label="Read as text" variant="secondary" colors={c} size="md" onPress={() => onText(true)} />, start]}</ButtonRow>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.xl, padding: 16, gap: 10 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line },
  intro: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  doneActions: { gap: 4, alignItems: 'stretch' },
});
