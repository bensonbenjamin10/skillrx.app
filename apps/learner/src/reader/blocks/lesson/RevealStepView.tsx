import { Button, ButtonRow } from '@skillrx/ui';
import { font, radius, type } from '@skillrx/tokens';
import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../../theme';
import { Rich } from '../Rich';
import { HintLine } from './HintLine';
import type { StepProps } from './stepProps';

/**
 * Think, then reveal (board LessonRevealPhone): the doctor says it or thinks it, shows the answer, and says honestly
 * whether they had it. "I didn't" records the step as shown; nothing is marked.
 */
export function RevealStepView({ step, onDone }: StepProps<'reveal'>) {
  const t = useReaderTheme();
  const c = readerButtons(t);
  const [open, setOpen] = useState(false);
  const [hinted, setHinted] = useState(false);
  return (
    <View style={styles.col}>
      {!open ? <Text style={[styles.say, { color: t.secondary }]}>Say it or think it, then show the answer.</Text> : null}
      {hinted && step.hint && !open ? <HintLine hint={step.hint} /> : null}
      {open ? (
        <View style={[styles.answer, { backgroundColor: t.tealTint, borderColor: t.tealLine }]}>
          <Text accessibilityRole="header" style={[styles.label, { color: t.tealText }]}>
            Answer
          </Text>
          <Rich spans={step.answer} style={[styles.text, { color: t.body }]} />
          <Rich spans={step.why} style={[styles.text, { color: t.secondary }]} />
        </View>
      ) : null}
      <View style={[styles.footer, { borderTopColor: t.border }]}>
        <ButtonRow>
          {open
            ? [
                <Button key="no" label="I didn’t" variant="secondary" colors={c} onPress={() => onDone('shown')} />,
                <Button key="yes" label="I had it" colors={c} onPress={() => onDone(hinted ? 'after-hint' : 'first-try')} />,
              ]
            : [
                ...(step.hint && !hinted ? [<Button key="hint" label="Hint" variant="secondary" colors={c} onPress={() => setHinted(true)} />] : []),
                <Button
                  key="show"
                  label="Show the answer"
                  colors={c}
                  onPress={() => {
                    setOpen(true);
                    AccessibilityInfo.announceForAccessibility(`Answer: ${spanText(step.answer)}`);
                  }}
                />,
              ]}
        </ButtonRow>
      </View>
    </View>
  );
}

const spanText = (s: ReadonlyArray<{ text: string }>) => s.map((x) => x.text).join('');

const styles = StyleSheet.create({
  col: { gap: 14 },
  say: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  answer: { borderWidth: 1, borderRadius: radius.md, padding: 12, gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  footer: { borderTopWidth: 1, paddingTop: 14 },
});
