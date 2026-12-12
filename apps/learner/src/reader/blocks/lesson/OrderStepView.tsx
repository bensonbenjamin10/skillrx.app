import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { HintLine } from './HintLine';
import { inOrder, moved, shuffled } from './lessonModel';
import { StepFeedback } from './StepFeedback';
import { StepFooter } from './StepFooter';
import type { StepProps } from './stepProps';
import { useStepTries } from './useStepTries';

/**
 * Put in order (board LessonOrderPhone): the items start shuffled (the same way every time) and move with up and down
 * buttons, each a 44-pt target with its own label, so it works by touch, keyboard and screen reader alike.
 */
export function OrderStepView({ step, last, onDone }: StepProps<'order'>) {
  const t = useReaderTheme();
  const tries = useStepTries();
  const [order, setOrder] = useState(() =>
    shuffled(
      step.items.map((x) => x.id),
      step.id,
    ),
  );
  const text = new Map(step.items.map((x) => [x.id, x.text] as const));
  const answering = tries.phase === 'answering';
  const wrongCount = order.filter((id, i) => step.items[i]?.id !== id).length;
  const show = () => {
    setOrder(step.items.map((x) => x.id));
    tries.show();
  };
  return (
    <View style={styles.col}>
      <View style={styles.list}>
        {order.map((id, i) => {
          const off = tries.phase === 'wrong' && step.items[i]?.id !== id;
          return (
            <View
              key={id}
              style={[
                styles.row,
                {
                  borderColor: tries.phase === 'right' ? t.teal : off ? t.amber : t.control,
                  backgroundColor: t.surface,
                },
              ]}
            >
              <Text style={[styles.n, { color: t.muted }]}>{i + 1}</Text>
              <Text accessibilityLabel={`${i + 1}. ${text.get(id)}${off ? ', in the wrong place' : ''}`} style={[styles.text, { color: t.ink }]}>
                {text.get(id)}
              </Text>
              {off ? <Text style={[styles.off, { color: t.amberText }]}>Wrong place</Text> : null}
              {answering ? (
                <>
                  <Arrow up disabled={i === 0} label={`Move ${text.get(id)} up`} onPress={() => setOrder(moved(order, i, -1))} />
                  <Arrow disabled={i === order.length - 1} label={`Move ${text.get(id)} down`} onPress={() => setOrder(moved(order, i, 1))} />
                </>
              ) : null}
            </View>
          );
        })}
      </View>
      {tries.hinted && step.hint && answering ? <HintLine hint={step.hint} /> : null}
      {tries.phase === 'wrong' ? (
        <StepFeedback right={false} title="Not in order yet" why={`${wrongCount} of ${order.length} are in the wrong place.`} />
      ) : null}
      {tries.phase === 'right' ? (
        <StepFeedback
          right
          title={tries.shown ? 'The order' : tries.checks === 2 ? 'Right, on the second try' : tries.checks > 2 ? 'Right, on another try' : 'Right'}
          why={step.why}
        />
      ) : null}
      <StepFooter
        phase={tries.phase}
        hintLeft={!!step.hint && !tries.hinted && tries.phase !== 'right'}
        onHint={tries.hint}
        check={{ label: 'Check', disabled: false, onPress: () => tries.check(inOrder(step, order)) }}
        onRetry={tries.retry}
        onShow={tries.canShow ? show : undefined}
        onNext={() => onDone(tries.outcome())}
        last={last}
      />
    </View>
  );
}

function Arrow({ up, disabled, label, onPress }: { up?: boolean; disabled: boolean; label: string; onPress: () => void }) {
  const t = useReaderTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Text style={[styles.arrowText, { color: disabled ? t.track : t.ink }]}>{up ? '↑' : '↓'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  col: { gap: 14 },
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: touchTarget + 8, borderWidth: 1, borderRadius: radius.md - 2, paddingLeft: 12, gap: 8 },
  n: { width: 18, fontFamily: font.uiSemibold, fontSize: type.label.size },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: 20, paddingVertical: 10 },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontFamily: font.uiSemibold, fontSize: type.lead.size },
  pressed: { opacity: 0.6 },
  off: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, paddingRight: 12 },
});
