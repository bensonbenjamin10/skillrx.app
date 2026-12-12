import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { Chip } from './Chip';
import { HintLine } from './HintLine';
import { misplaced } from './lessonModel';
import { StepFeedback } from './StepFeedback';
import { StepFooter } from './StepFooter';
import { plain, type StepProps } from './stepProps';
import { useStepTries } from './useStepTries';

/**
 * Sort the findings into boxes (board LessonSort*): tap a finding, then tap the box it belongs in; tap a placed finding
 * to pick it up again. Check says which are in the wrong box, each with its own reason; Try again puts those back.
 */
export function SortStepView({ step, last, onDone }: StepProps<'sort'>) {
  const t = useReaderTheme();
  const tries = useStepTries();
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState<string | null>(null);
  const wrong = tries.phase === 'wrong' ? misplaced(step, placed) : [];
  const answering = tries.phase === 'answering';
  const loose = step.items.filter((x) => !placed[x.id]);
  const put = (bin: string) => {
    if (!chosen) return;
    setPlaced({ ...placed, [chosen]: bin });
    setChosen(null);
  };
  const stateOf = (id: string) => (chosen === id ? 'chosen' : tries.phase === 'right' ? 'right' : wrong.includes(id) ? 'wrong' : 'plain');
  const retry = () => {
    const keep = { ...placed };
    for (const id of wrong) delete keep[id];
    setPlaced(keep);
    tries.retry();
  };
  const show = () => {
    setPlaced(Object.fromEntries(step.items.map((x) => [x.id, x.bin])));
    tries.show();
  };
  return (
    <View style={styles.col}>
      {loose.length ? (
        <View style={styles.pool}>
          {loose.map((x) => (
            <Chip
              key={x.id}
              text={plain(x.text)}
              state={stateOf(x.id)}
              label={`${x.text}${chosen === x.id ? ', chosen' : ''}`}
              onPress={answering ? () => setChosen(chosen === x.id ? null : x.id) : undefined}
            />
          ))}
        </View>
      ) : null}
      <View style={styles.bins}>
        {step.bins.map((b) => (
          <View
            key={b.id}
            style={[
              styles.bin,
              step.bins.length > 2 && styles.binWide,
              { borderColor: t.teal, backgroundColor: t.tealTint, borderStyle: answering ? 'dashed' : 'solid' },
            ]}
          >
            <Text style={[styles.binLabel, { color: t.secondary }]}>{b.label}</Text>
            {step.items
              .filter((x) => placed[x.id] === b.id)
              .map((x) => (
                <Chip
                  key={x.id}
                  text={plain(x.text)}
                  state={stateOf(x.id)}
                  label={chosen && chosen !== x.id ? `Put it in ${b.label}` : `${x.text}, in ${b.label}${stateOf(x.id) === 'wrong' ? ', the wrong box' : ''}`}
                  onPress={answering ? () => (chosen && chosen !== x.id ? put(b.id) : setChosen(chosen === x.id ? null : x.id)) : undefined}
                />
              ))}
            {answering && chosen && placed[chosen] !== b.id ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Put it in ${b.label}`}
                onPress={() => put(b.id)}
                style={({ pressed }) => [styles.put, pressed && styles.pressed]}
              >
                <Text style={[styles.tap, { color: t.tealText }]}>Tap to put it here</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
      </View>
      {tries.hinted && step.hint && answering ? <HintLine hint={step.hint} /> : null}
      {tries.phase === 'wrong' ? (
        <StepFeedback
          right={false}
          title="Not quite"
          why={step.items
            .filter((x) => wrong.includes(x.id))
            .map((x) => x.why)
            .join(' ')}
        />
      ) : null}
      {tries.phase === 'right' ? (
        <StepFeedback
          right
          title={
            tries.shown ? 'Here is where each goes' : tries.checks === 2 ? 'Right, on the second try' : tries.checks > 2 ? 'Right, on another try' : 'Right'
          }
          why={step.why}
        />
      ) : null}
      <StepFooter
        phase={tries.phase}
        hintLeft={!!step.hint && !tries.hinted && tries.phase !== 'right'}
        onHint={tries.hint}
        check={{ label: 'Check', disabled: loose.length > 0, onPress: () => tries.check(misplaced(step, placed).length === 0) }}
        onRetry={retry}
        onShow={tries.canShow ? show : undefined}
        onNext={() => onDone(tries.outcome())}
        last={last}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  col: { gap: 14 },
  pool: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bins: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bin: { flexGrow: 1, flexBasis: 0, minWidth: 140, minHeight: 120, borderWidth: 2, borderRadius: radius.lg, padding: 12, gap: 8 },
  binWide: { flexBasis: '45%' },
  binLabel: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20 },
  put: { minHeight: touchTarget, justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  tap: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
