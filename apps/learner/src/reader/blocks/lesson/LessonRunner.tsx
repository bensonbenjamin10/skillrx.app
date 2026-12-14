import type { LessonOutcome } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { type ComponentRef, useEffect, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { useBoxPad } from '../useBoxPad';
import { LessonCase } from './LessonCase';
import { caseLines, STEP_LABEL, type Lesson } from './lessonModel';
import { OrderStepView } from './OrderStepView';
import { PickStepView } from './PickStepView';
import { RevealStepView } from './RevealStepView';
import { SortStepView } from './SortStepView';

interface Props {
  lesson: Lesson;
  at: number;
  onDone: (index: number, outcome: LessonOutcome) => void;
  onStop: () => void;
}

/**
 * The lesson running in place, inside the note (boards LessonRun*, Lesson* steps): a header with the title, "Step 2 of
 * 5 · …", a plain ✕ that stops (the run is kept, so the card offers Resume) and a bar per step; then the case as it
 * stands, the step's question and the step itself. Each step starts fresh (keyed by its id).
 */
export function LessonRunner({ lesson, at, onDone, onStop }: Props) {
  const t = useReaderTheme();
  // On a phone the card runs from margin to margin and its words stay on the note's line (board ReaderLayout, rule 1).
  const pad = useBoxPad(styles.card.borderWidth);
  const step = lesson.steps[at]!;
  const last = at === lesson.steps.length - 1;
  const done = (o: LessonOutcome) => onDone(at, o);
  const prompt = useRef<ComponentRef<typeof Text>>(null);
  // A new step: move the screen reader to its question, and say where the doctor is.
  useEffect(() => {
    const node = Platform.OS === 'web' ? null : findNodeHandle(prompt.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
    AccessibilityInfo.announceForAccessibility(`Step ${at + 1} of ${lesson.steps.length}. ${step.prompt}`);
  }, [at, lesson.steps.length, step.prompt]);
  return (
    <View accessibilityLabel="Active lesson, running" style={[styles.card, { borderColor: t.teal, backgroundColor: t.surface }]}>
      <View style={[styles.head, pad === undefined ? null : { paddingLeft: pad }, { borderBottomColor: t.border }]}>
        <View style={styles.titleRow}>
          <View style={styles.titles}>
            <Text numberOfLines={1} style={[styles.title, { color: t.ink }]}>
              {lesson.title}
            </Text>
            <Text style={[styles.status, { color: t.muted }]}>
              Step {at + 1} of {lesson.steps.length} · {STEP_LABEL[step.kind]}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Stop the lesson"
            onPress={onStop}
            style={({ pressed }) => [styles.x, pressed && styles.pressed]}
          >
            <Text style={[styles.xText, { color: t.ink }]}>✕</Text>
          </Pressable>
        </View>
        <View style={styles.bars} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {lesson.steps.map((s, i) => (
            <View key={s.id} style={[styles.bar, { backgroundColor: i < at ? t.teal : i === at ? t.tealLine : t.track }]} />
          ))}
        </View>
      </View>
      <View style={[styles.body, pad === undefined ? null : { paddingHorizontal: pad }]}>
        <LessonCase lines={caseLines(lesson, at)} />
        <Text ref={prompt} accessibilityRole="header" style={[styles.prompt, { color: t.ink }]}>
          {step.prompt}
        </Text>
        {step.kind === 'sort' ? <SortStepView key={step.id} step={step} last={last} onDone={done} /> : null}
        {step.kind === 'pick' ? <PickStepView key={step.id} step={step} last={last} onDone={done} /> : null}
        {step.kind === 'order' ? <OrderStepView key={step.id} step={step} last={last} onDone={done} /> : null}
        {step.kind === 'reveal' ? <RevealStepView key={step.id} step={step} last={last} onDone={done} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1.5, borderRadius: radius.xl, overflow: 'hidden' },
  head: { paddingTop: 10, paddingBottom: 12, paddingLeft: 18, paddingRight: 8, gap: 10, borderBottomWidth: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titles: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: 22 },
  status: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  x: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  xText: { fontFamily: font.uiSemibold, fontSize: type.lead.size },
  pressed: { opacity: 0.6 },
  bars: { flexDirection: 'row', gap: 4, paddingRight: 10 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  body: { padding: 16, gap: 14 },
  prompt: { fontFamily: font.heading, fontSize: type.noteLarge.size, lineHeight: 24 },
});
