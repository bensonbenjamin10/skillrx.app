import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip } from './Chip';
import { HintLine } from './HintLine';
import { StepFeedback } from './StepFeedback';
import { StepFooter } from './StepFooter';
import { plain, type StepProps } from './stepProps';
import { useStepTries } from './useStepTries';

/**
 * Choose one (boards LessonPick*, LessonRight*): a tap answers. A wrong pick says why it is wrong and asks for another
 * try; the right one says why it is right. After two wrong picks the answer can be shown.
 */
export function PickStepView({ step, last, onDone }: StepProps<'pick'>) {
  const tries = useStepTries();
  const [picked, setPicked] = useState<string | null>(null);
  const right = step.options.find((o) => o.right)!;
  const chosen = step.options.find((o) => o.id === picked);
  const pick = (id: string) => {
    setPicked(id);
    tries.check(id === right.id);
  };
  const stateOf = (id: string) => (tries.phase === 'right' && id === right.id ? 'right' : tries.phase === 'wrong' && id === picked ? 'wrong' : 'plain');
  return (
    <View style={styles.col}>
      <View style={styles.options}>
        {step.options.map((o) => (
          <Chip
            key={o.id}
            text={plain(o.text)}
            state={stateOf(o.id)}
            wrongMark="Not this one"
            label={stateOf(o.id) === 'wrong' ? `${o.text}, not this one` : o.text}
            onPress={tries.phase === 'answering' ? () => pick(o.id) : undefined}
          />
        ))}
      </View>
      {tries.hinted && step.hint && tries.phase !== 'right' ? <HintLine hint={step.hint} /> : null}
      {tries.phase === 'wrong' && chosen ? <StepFeedback right={false} title="Not quite" why={chosen.why} /> : null}
      {tries.phase === 'right' ? (
        <StepFeedback
          right
          title={tries.shown ? 'The answer' : tries.checks === 2 ? 'Right, on the second try' : tries.checks > 2 ? 'Right, on another try' : 'Right'}
          why={step.why}
        />
      ) : null}
      <StepFooter
        phase={tries.phase}
        hintLeft={!!step.hint && !tries.hinted && tries.phase !== 'right'}
        onHint={tries.hint}
        onRetry={() => {
          setPicked(null);
          tries.retry();
        }}
        onShow={tries.canShow ? tries.show : undefined}
        onNext={() => onDone(tries.outcome())}
        last={last}
      />
    </View>
  );
}

const styles = StyleSheet.create({ col: { gap: 14 }, options: { gap: 8 } });
